//! 现代风国际信标网络页：页头（轮询结构）→ 01 当前时隙（轮转盘）→ 02 轮询表 →
//! 03 波段与频率 → 04 信号格式 → 05 怎么看 → 06 精度说明。
//!
//! 页面每秒刷新本机 UTC 时钟与时隙高亮；页头与 01 当前时隙在首屏可见，02–06 各自包
//! `Deferred` 让出首帧，占位高度取三语实测下限（见 `docs/engineering/performance.md` §2）。

use std::time::Duration;

use ham_web_core::beacons::{beacon_slot, utc_clock};
use leptos::prelude::*;

use super::accuracy_panel::BcAccuracy;
use super::bands_panel::BcBands;
use super::head::BcHead;
use super::how_panel::BcHow;
use super::live_panel::BcLive;
use super::rotation_panel::BcRotation;
use super::signal_panel::BcSignal;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernBeaconsPage() -> impl IntoView {
  let now = RwSignal::new(crate::util::now_ms());
  if let Ok(handle) = set_interval_with_handle(
    move || now.set(crate::util::now_ms()),
    Duration::from_secs(1),
  ) {
    on_cleanup(move || handle.clear());
  }

  let epoch = Memo::new(move |_| now.get().div_euclid(1000));
  let slot = Memo::new(move |_| beacon_slot(epoch.get()));
  // 台站每十秒才切换，秒数变化不应唤醒表盘刻度和轮询表。
  let index = Memo::new(move |_| slot.get().0);
  let into = Signal::derive(move || slot.get().1);
  let clock = Memo::new(move |_| utc_clock(epoch.get()));

  view! {
    <div class="md-root">
      <div class="md-page md-bc-page">
        <BcHead />
        <BcLive index=index into=into clock=clock />
        <Deferred min_height="17.5rem">
          <BcRotation current=index />
        </Deferred>
        <Deferred min_height="10.5rem">
          <BcBands />
        </Deferred>
        <Deferred min_height="15.5rem">
          <BcSignal />
        </Deferred>
        <Deferred min_height="8.5rem">
          <BcHow />
        </Deferred>
        <Deferred min_height="3.5rem">
          <BcAccuracy />
        </Deferred>
      </div>
    </div>
  }
}
