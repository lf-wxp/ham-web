//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 静态标签 / 5 行带宽谱。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，带宽谱进右栏，
//! 范围说明作子节点；视觉取值由 `45-analog-modes.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use leptos::prelude::*;

use super::spectrum::BandSpectrum;
use super::summary_text;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn AnalogHead() -> impl IntoView {
  let side = ViewFn::from(|| view! { <BandSpectrum /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-am-count md-mono",
        side: "md-am-head-side",
      }
      kicker=TextValue::i18n("knowledge.am-kicker")
      title=Signal::derive(move || t("shell.analog-modes"))
      subtitle=Signal::derive(move || t("knowledge.cw-ssb-am-fm"))
      suffix=InstrumentSuffix {
        class: "md-am-title-en md-mono",
        text: Signal::derive(move || t("knowledge.am-title-en")),
      }
      counts=InstrumentCounts::Summary(Signal::derive(summary_text))
      side=side
    >
      <p class="md-am-scope">{move || t("knowledge.am-scope")}</p>
    </ModernInstrumentHead>
  }
}
