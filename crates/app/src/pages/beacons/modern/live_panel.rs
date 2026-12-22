//! 01 当前时隙 / LIVE SLOT：头部（01 / 当前时隙 / LIVE SLOT / UTC 时钟）+
//! 左侧轮转盘 + 右侧当前台（呼号 44px、位置、洲、时隙序号、10 格进度、剩余秒数）。
//!
//! 设计板上的「静态快照 · 非实时」徽标与底部快照说明属于设计期说明，不进产品页；
//! 产品页每秒刷新本机 UTC 时钟与时隙高亮。

use ham_web_core::beacons::BEACONS;
use leptos::prelude::*;

use super::dial::BcDial;
use super::slot_bar::BcSlotBar;
use super::{remaining_text, slot_of_text, slot_progress_text};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn BcLive(
  #[prop(into)] index: Signal<usize>,
  #[prop(into)] into: Signal<i64>,
  #[prop(into)] clock: Signal<String>,
) -> impl IntoView {
  let station = move || BEACONS[index.get()];

  view! {
    <section class="md-panel md-panel-flush md-bc-live" aria-labelledby="md-bc-live-title">
      <div class="md-bc-live-head">
        <span class="md-bc-no md-mono">"01"</span>
        <h2 class="md-bc-h" id="md-bc-live-title">
          {move || t("knowledge.bc-live-title")}
        </h2>
        <span class="md-bc-en md-mono">{move || t("knowledge.bc-live-en")}</span>
        <span class="md-bc-clock">
          <b class="md-mono" data-slot="beacon-utc">{move || clock.get()}</b>
          <i class="md-mono">"UTC"</i>
        </span>
      </div>
      <div class="md-bc-live-body">
        <BcDial index=index into=into />
        <div class="md-bc-now">
          <span class="md-bc-now-kicker md-mono">
            {move || t("knowledge.bc-now-kicker")}
          </span>
          <div class="md-bc-now-call md-mono">{move || station().0}</div>
          <div class="md-bc-now-meta">
            <span class="md-bc-now-loc">{move || kt_tracked(station().1)}</span>
            <span class="md-bc-now-region">{move || kt_tracked(station().2)}</span>
            <span class="md-bc-now-slot md-mono">
              {move || slot_of_text(index.get(), BEACONS.len())}
            </span>
          </div>
          <BcSlotBar into=into />
          <div class="md-bc-now-foot">
            <span>{move || slot_progress_text(into.get())}</span>
            <span>{move || remaining_text(into.get())}</span>
          </div>
        </div>
      </div>
    </section>
  }
}
