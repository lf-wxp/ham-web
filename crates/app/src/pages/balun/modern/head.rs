//! 页头：眉标 + 30px 标题 + 等宽后缀 + 4 组派生计数 + 副标题 + 范围说明 +
//! 三档读法索引 + 5 条概念索引；右栏是 `1.8–30 MHz` 领域标签与 320px 转换示意。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `79-balun.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。

use ham_web_core::balun::BALUN_CONCEPTS;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::head_side::BnHeadSide;
use super::labels::{
  concept_count_text, index_aria_text, ratio_count_text, scope_text, segment_count_text,
  tip_count_text,
};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath, ReadPathItem};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

const READPATH: [ReadPathItem; 3] = [
  ("01", "knowledge.bn-readpath-type", "blue"),
  ("02", "knowledge.bn-readpath-ratio", "accent"),
  ("03", "knowledge.bn-readpath-choke", "green"),
];

#[component]
pub(super) fn BnHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(concept_count_text),
    Signal::derive(ratio_count_text),
    Signal::derive(tip_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <BnHeadSide /> });
  let index_items = BALUN_CONCEPTS
    .iter()
    .enumerate()
    .map(|(index, &(term, _))| {
      let no = format_ordinal(index);
      view! {
        <span role="listitem">
          <b class="md-mono">{no}</b>
          {move || kt_tracked(term)}
        </span>
      }
    })
    .collect_view();

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-bn-count md-mono",
        side: "md-bn-head-side",
      }
      kicker=TextValue::i18n("knowledge.bn-kicker")
      title=Signal::derive(move || t("knowledge.baluns-and-ununs"))
      subtitle=Signal::derive(move || t("knowledge.balanced-to-unbalanced-impedance"))
      suffix=InstrumentSuffix {
        class: "md-bn-title-en",
        text: Signal::derive(move || t("knowledge.bn-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-bn-head-main">
        <p class="md-bn-scope">{scope_text}</p>
        <ModernReadPath path=ReadPath::LongSteps(&READPATH) />
        <div
          class="md-bn-index"
          role="list"
          aria-label=index_aria_text
        >
          {index_items}
        </div>
      </div>
    </ModernInstrumentHead>
  }
}
