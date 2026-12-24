//! 两套皮肤共用的本地矩阵与可选太阳活动快照。

use ham_web_core::muf::forecast::{LiveSolar, SolarApi, grids_incomplete, matrix_from_inputs};
use ham_web_core::voacap::{HOURS_PER_DAY, Heatmap};
use leptos::prelude::*;
use leptos::task::spawn_local;

use crate::data::fetch_external_json;

#[derive(Clone, Copy)]
pub(super) struct HeatState {
  pub tx: RwSignal<String>,
  pub rx: RwSignal<String>,
  pub month: RwSignal<String>,
  pub ssn: RwSignal<String>,
  pub hour: RwSignal<u32>,
  /// 现代风选中波段跟随滑杆；像素风单独保留点击时的格子。
  pub selected_band: RwSignal<Option<&'static str>>,
  pub map: Memo<Option<Heatmap>>,
  pub live: RwSignal<Option<LiveSolar>>,
  pub fetched: RwSignal<bool>,
  pub touched: RwSignal<bool>,
}

impl HeatState {
  pub fn new() -> Self {
    let tx = RwSignal::new(String::from("OM89"));
    let rx = RwSignal::new(String::from("IO91"));
    let month = RwSignal::new(String::from("10"));
    let ssn = RwSignal::new(String::from("100"));
    let map =
      Memo::new(move |_| matrix_from_inputs(&tx.read(), &rx.read(), &month.read(), &ssn.read()));
    let state = Self {
      tx,
      rx,
      month,
      ssn,
      hour: RwSignal::new(js_sys::Date::new_0().get_utc_hours().min(23)),
      selected_band: RwSignal::new(None),
      map,
      live: RwSignal::new(None),
      fetched: RwSignal::new(false),
      touched: RwSignal::new(false),
    };

    // 必须在组件挂载时登记清理；取到快照前用户可能已离页，或已经手改了黑子数。
    let alive = crate::util::mount_guard();
    spawn_local(async move {
      let api = fetch_external_json::<SolarApi>("/api/solar").await;
      if !alive() {
        return;
      }
      if let Some(live) = api.ok().and_then(SolarApi::snapshot) {
        state.live.set(Some(live));
        if !state.touched.get_untracked() {
          state.apply_live();
        }
      }
      state.fetched.set(true);
    });
    state
  }

  pub fn incomplete(&self) -> bool {
    grids_incomplete(&self.tx.read(), &self.rx.read())
  }

  pub fn hour_idx(&self) -> usize {
    (self.hour.get() as usize).min(HOURS_PER_DAY - 1)
  }

  pub fn apply_live(&self) {
    if let Some(live) = self.live.get_untracked() {
      self.ssn.set(format!("{:.0}", live.ssn));
      self.touched.set(false);
    }
  }
}

/// 两套矩阵表头都只标 3 的倍数整点，避免 24 列挤在一起。
pub(super) fn hour_label(hour: usize) -> String {
  if hour.is_multiple_of(3) {
    format!("{hour:02}")
  } else {
    String::new()
  }
}
