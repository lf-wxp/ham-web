//! SOTA / POTA 编号查询的共享状态机：输入、请求、失败与本地日志计数只写一份。
//!
//! 两套皮肤各有自己的视图（像素风 `pixel_lookup.rs`、现代风 `modern/lookup_*`），
//! 但查询动作、过短校验、结果类型与本地日志只读计数都走这里，避免两个分支各自维护
//! 一份请求逻辑。

use leptos::prelude::*;
use leptos::task::spawn_local;

use crate::data;
use crate::i18n::t;
use crate::pages::log::{LogStore, use_log_store};

/// SOTA 山峰详情。
#[derive(serde::Deserialize, Clone)]
pub(super) struct SummitInfo {
  pub reference: String,
  pub name: String,
  pub region: String,
  pub altitude_m: i32,
  pub points: i32,
  pub latitude: f64,
  pub longitude: f64,
}

/// POTA 公园详情。
#[derive(serde::Deserialize, Clone)]
pub(super) struct ParkInfo {
  pub reference: String,
  pub name: String,
  pub entity: String,
  pub grid: String,
  pub latitude: f64,
  pub longitude: f64,
}

/// 查询结果。
#[derive(Clone)]
pub(super) enum LookupResult {
  Summit(SummitInfo),
  Park(ParkInfo),
}

/// 编号查询的响应式状态（两套皮肤共用）。
#[derive(Clone, Copy)]
pub(super) struct PortableLookupState {
  /// 当前模式：`false` = SOTA 山峰，`true` = POTA 公园。
  pub pota: RwSignal<bool>,
  /// 输入框里的编号（原样保存，查询时再 trim 并转大写）。
  pub code: RwSignal<String>,
  pub result: RwSignal<Option<LookupResult>>,
  pub loading: RwSignal<bool>,
  pub failed: RwSignal<bool>,
  store: LogStore,
}

impl PortableLookupState {
  /// 建一份查询状态；必须在已提供日志 store 的路由内调用。
  pub(super) fn new() -> Self {
    Self {
      pota: RwSignal::new(false),
      code: RwSignal::new(String::new()),
      result: RwSignal::new(None),
      loading: RwSignal::new(false),
      failed: RwSignal::new(false),
      store: use_log_store(),
    }
  }

  /// 发起一次查询：trim 后不足 3 个字符只弹提示、不发请求；查询中锁按钮并先清旧结果。
  pub(super) fn run(&self) {
    // 已有一个查询在途：按钮已禁用，但输入框的回车路径还会调到这里 —— 不拦就会并发两个
    // 请求，两条响应互相覆盖结果，先回来的那条还会提前清掉 `loading` 让按钮解锁。
    if self.loading.get() {
      return;
    }
    let c = self.code.get().trim().to_uppercase();
    if c.len() < 3 {
      crate::ui::push_error(t("common.enter-a-reference-e"));
      return;
    }
    self.loading.set(true);
    self.failed.set(false);
    self.result.set(None);
    let is_pota = self.pota.get();
    let url = if is_pota {
      format!("/api/pota?ref={c}")
    } else {
      format!("/api/sota?ref={c}")
    };
    let result = self.result;
    let failed = self.failed;
    let loading = self.loading;
    spawn_local(async move {
      if is_pota {
        match data::fetch_external_json::<ParkInfo>(&url).await {
          Ok(p) => result.set(Some(LookupResult::Park(p))),
          Err(_) => failed.set(true),
        }
      } else {
        match data::fetch_external_json::<SummitInfo>(&url).await {
          Ok(s) => result.set(Some(LookupResult::Summit(s))),
          Err(_) => failed.set(true),
        }
      }
      loading.set(false);
    });
  }

  /// 本地日志里同一编号的激活次数（`my_sota_ref` / `my_pota_ref` 不区分大小写匹配）。
  pub(super) fn local_count(&self, reference: &str) -> usize {
    self.store.logbook.with(|lb| {
      lb.entries
        .iter()
        .filter(|e| {
          e.my_sota_ref.eq_ignore_ascii_case(reference)
            || e.my_pota_ref.eq_ignore_ascii_case(reference)
        })
        .count()
    })
  }
}

/// 坐标显示为 `纬度, 经度` 一行（4 位小数）。
pub(super) fn coord_text(lat: f64, lon: f64) -> String {
  format!("{lat:.4}, {lon:.4}")
}
