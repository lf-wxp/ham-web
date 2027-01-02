//! DX 判读的共享状态机：现代风 `DxPanel` 与像素风 `DxFactsBlock` 共用。
//!
//! 只持有数据与异步动作（每 30 s 的 UTC 时刻、每 60 s 的太阳黑子数、`facts` 派生、
//! 已保存 NEC 设计的求解与增益），两套皮肤各自只画自己的 DOM。
//! 换呼号、换设计或本台网格变化都会清空旧的增益结果。

use std::time::Duration;

use ham_web_core::antenna_coverage::{GainMode, PatternSlices, gain_toward};
use ham_web_core::dx_facts::{Facts, facts};
use ham_web_core::nec::solve_with_lines;
use ham_web_core::nec_designs::{DESIGNS_KEY, DesignBook};
use ham_web_core::watch_windows::When;
use leptos::prelude::*;
use leptos::task::spawn_local;
use serde::Deserialize;

use crate::data;
use crate::pages::log::use_log_store;
use crate::ui::SelectOption;
use crate::util::sleep;

/// `/api/solar` 里 DX 判读要用的一项。
#[derive(Deserialize, Clone)]
struct SolarApi {
  sunspots: Option<i32>,
}

/// 此刻的 UTC 日期与小时。
fn now_utc() -> When {
  let d = js_sys::Date::new_0();
  When {
    year: d.get_utc_full_year(),
    month: d.get_utc_month() + 1,
    day: d.get_utc_date(),
    utc_hour: f64::from(d.get_utc_hours()) + f64::from(d.get_utc_minutes()) / 60.0,
  }
}

/// 一次 NEC 增益计算的结果。
#[derive(Clone, PartialEq)]
pub(super) enum NecOutcome {
  /// 设计名、频率（MHz）、方位、增益（dBi）、相对峰值的损失（dB）。
  Gain {
    name: String,
    freq_mhz: f64,
    bearing: f64,
    gain: f64,
    loss: f64,
  },
  /// 这份设计解不出来。
  Unsolvable,
}

/// DX 判读的响应式状态与动作；字段均可复制，能直接在各视图闭包里使用。
#[derive(Clone, Copy)]
pub(super) struct DxFactsState {
  /// 当前 UTC 时刻（30 s 刷新）。
  pub when: RwSignal<When>,
  /// 太阳黑子数（`/api/solar` 每 60 s 刷新，缺省 `None`）。
  pub ssn: Memo<Option<f64>>,
  /// 五类事实的派生结果。
  pub found: Memo<Facts>,
  /// 已保存的 NEC 设计当前选中的 id。
  pub picked: RwSignal<String>,
  /// 最近一次增益计算结果。
  pub outcome: RwSignal<Option<NecOutcome>>,
  /// 求解是否正在进行。
  pub busy: RwSignal<bool>,
  /// 已保存设计对应的下拉选项。
  options: StoredValue<Vec<SelectOption>>,
  /// 计算当前选中设计在该方位的增益。
  pub compute: Callback<()>,
}

impl DxFactsState {
  /// 已保存设计的下拉选项（调用处按需克隆）。
  #[must_use]
  pub fn options(&self) -> Vec<SelectOption> {
    self.options.with_value(Clone::clone)
  }

  /// 是否至少保存了一份 NEC 设计。
  #[must_use]
  pub fn has_options(&self) -> bool {
    self.options.with_value(|options| !options.is_empty())
  }
}

/// 在组件体里挂一次：创建定时器、太阳数据拉取、事实派生与 NEC 求解动作。
pub(super) fn use_dx_facts_state(call: Signal<String>, home_grid: Signal<String>) -> DxFactsState {
  let store = use_log_store();
  let when = RwSignal::new(now_utc());
  let solar = RwSignal::new(None::<SolarApi>);
  if let Ok(handle) = set_interval_with_handle(move || when.set(now_utc()), Duration::from_secs(30))
  {
    on_cleanup(move || handle.clear());
  }
  let refresh = move || {
    spawn_local(async move {
      if let Ok(api) = data::fetch_external_json::<SolarApi>("/api/solar").await {
        solar.try_set(Some(api));
      }
    });
  };
  refresh();
  if let Ok(handle) = set_interval_with_handle(refresh, Duration::from_secs(60)) {
    on_cleanup(move || handle.clear());
  }

  let ssn = Memo::new(move |_| {
    solar
      .with(|s| s.as_ref().and_then(|s| s.sunspots))
      .map(f64::from)
  });
  let found = Memo::new(move |_| {
    store.logbook.with(|lb| {
      facts(
        &call.get(),
        &home_grid.get(),
        &lb.entries,
        &when.get(),
        ssn.get(),
      )
    })
  });

  // 已保存的 NEC 设计：挂载时读一次（`/nec` 在另一个路由，保存之后回到这里会重新挂载）。
  let book = crate::kv::load_snapshot(DESIGNS_KEY)
    .and_then(|json| DesignBook::parse(&json))
    .unwrap_or_default();
  let options: Vec<SelectOption> = book
    .designs
    .iter()
    .map(|d| SelectOption::new(d.id.to_string(), d.name.clone()))
    .collect();
  let picked = RwSignal::new(
    book
      .designs
      .first()
      .map(|d| d.id.to_string())
      .unwrap_or_default(),
  );
  let options = StoredValue::new(options);
  let book = StoredValue::new(book);
  let outcome = RwSignal::new(None::<NecOutcome>);
  let busy = RwSignal::new(false);
  // 换呼号、换设计或本台网格变了：旧的增益不再对得上。
  Effect::new(move |_| {
    call.track();
    home_grid.track();
    picked.track();
    outcome.set(None);
  });

  let compute = Callback::new(move |()| {
    let Some(bearing) = found.with_untracked(|f| f.path.map(|p| p.bearing_deg)) else {
      return;
    };
    let id: u64 = picked.get_untracked().parse().unwrap_or(0);
    busy.set(true);
    outcome.set(None);
    spawn_local(async move {
      // 让「计算中…」先画出来：求解是同步的，会占住主线程一小会儿。
      sleep(30).await;
      let result = book.with_value(|b| {
        let d = b.get(id)?;
        let (input, lines) = d.model.to_input();
        let freq_mhz = input.freq_hz / 1_000_000.0;
        let solved = solve_with_lines(&input, &lines)?;
        let (gain, loss) = gain_toward(
          &PatternSlices::from(&solved),
          bearing,
          GainMode::BestElevation,
        )?;
        Some(NecOutcome::Gain {
          name: d.name.clone(),
          freq_mhz,
          bearing,
          gain,
          loss,
        })
      });
      outcome.try_set(Some(result.unwrap_or(NecOutcome::Unsolvable)));
      busy.try_set(false);
    });
  });

  DxFactsState {
    when,
    ssn,
    found,
    picked,
    outcome,
    busy,
    options,
    compute,
  }
}
