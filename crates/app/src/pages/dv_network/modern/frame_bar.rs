//! 两格各代表一个 30 ms 时隙，合为一帧。正文已含完整时序，图示不重复播报。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn FrameBar() -> impl IntoView {
  view! {
    <div class="md-dvn-frame" aria-hidden="true">
      <span class="md-dvn-frame-label md-mono">{move || t("knowledge.dvn-frame-label")}</span>
      <div class="md-dvn-frame-body">
        <span class="md-dvn-slot"><em class="md-mono">"SLOT 1"</em></span>
        <span class="md-dvn-slot"><em class="md-mono">"SLOT 2"</em></span>
      </div>
      <div class="md-dvn-frame-foot">
        <span>{move || t("knowledge.dvn-frame-tdma")}</span>
        <span class="md-mono">{move || t("knowledge.dvn-frame-same-channel")}</span>
      </div>
    </div>
  }
}
