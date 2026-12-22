//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生总量 + 副标题 + 范围说明 + 右栏标签与形状注。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；范围说明里的两个内链分别指向呼号知识与 DX 奖状。

use leptos::prelude::*;

use super::head_count_text;
use super::head_side::ZnHeadSide;
use super::state::ZoneState;
use crate::i18n::{t, tf_parts};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn ZnHead(state: ZoneState) -> impl IntoView {
  let side = ViewFn::from(move || view! { <ZnHeadSide state=state /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-zn-count md-mono",
        side: "md-zn-head-side",
      }
      kicker=TextValue::i18n("knowledge.zn-kicker")
      title=Signal::derive(move || t("radio.cq-itu-zone-map"))
      subtitle=Signal::derive(move || t("knowledge.zn-subtitle"))
      suffix=InstrumentSuffix {
        class: "md-zn-title-en",
        text: Signal::derive(move || t("knowledge.zn-title-en")),
      }
      counts=InstrumentCounts::Summary(Signal::derive(head_count_text))
      side=side
    >
      <p class="md-zn-scope">
        {move || {
          let parts = tf_parts("knowledge.zn-scope");
          let part = |i: usize| parts.get(i).cloned().unwrap_or_default();
          view! {
            {part(0)}
            <a href="/callsign">{move || t("tools.callsign-knowledge")}</a>
            {part(1)}
            <a href="/awards">{move || t("shell.dx-awards")}</a>
            {part(2)}
          }
        }}
      </p>
    </ModernInstrumentHead>
  }
}
