//! 页头：眉标 + 30px 标题 + 等宽后缀 + 3 组派生计数 + 副标题 + 范围说明 +
//! 四问读法索引；右栏是 340px 波前平面（含四形态图例与窄屏速览）。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `77-polarization.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。

use leptos::prelude::*;

use super::head_side::PolHeadSide;
use super::{READPATH, scope_text, segment_count_text, tip_count_text, type_count_text};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn PolHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(type_count_text),
    Signal::derive(tip_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <PolHeadSide /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-pol-count md-mono",
        side: "md-pol-head-side",
      }
      kicker=TextValue::i18n("knowledge.pol-kicker")
      title=Signal::derive(move || t("shell.polarization"))
      subtitle=Signal::derive(move || {
        t("knowledge.horizontal-vertical-circular-polarisation")
      })
      suffix=InstrumentSuffix {
        class: "md-pol-title-en",
        text: Signal::derive(move || t("knowledge.pol-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-pol-head-main">
        <p class="md-pol-scope">{move || scope_text()}</p>
        <ModernReadPath path=ReadPath::Questions(&READPATH) />
      </div>
    </ModernInstrumentHead>
  }
}
