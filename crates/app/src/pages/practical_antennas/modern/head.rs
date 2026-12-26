//! 页头：眉标 + 30px 标题 + 等宽后缀 + 4 组派生计数 + 副标题 + 三档读法索引 + 范围说明；
//! 右栏是 `2.5–3.2 kΩ → 50 Ω` 领域标签与 340px 场景选型盘。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `85-practical-antennas.css` 收紧到
//! 设计板，共享网格页头规则在 `09-page-head.css`。设计板的 `STATIC · 编译期` /
//! `SIG · READ` 签名徽标与页尾 / 数据契约等板专用面板按「设计期说明文字不进产品页」
//! 的口径不进产品，只保留比值领域标签。

use leptos::prelude::*;

use super::head_side::PtHeadSide;
use super::labels::{concept_count_text, model_count_text, plan_count_text, segment_count_text};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath, ReadPathItem};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

const READPATH: [ReadPathItem; 3] = [
  ("01", "knowledge.pt-readpath-select", "accent"),
  ("02", "knowledge.pt-readpath-why", "blue"),
  ("03", "knowledge.pt-readpath-tips", "green"),
];

#[component]
pub(super) fn PtHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(concept_count_text),
    Signal::derive(plan_count_text),
    Signal::derive(model_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <PtHeadSide /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-pt-count md-mono",
        side: "md-pt-head-side",
      }
      kicker=TextValue::i18n("knowledge.pt-kicker")
      title=Signal::derive(move || t("knowledge.practical-antenna-topics"))
      subtitle=Signal::derive(move || t("knowledge.how-to-choose-between"))
      suffix=InstrumentSuffix {
        class: "md-pt-title-en",
        text: Signal::derive(move || t("knowledge.pt-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-pt-head-main">
        <ModernReadPath path=ReadPath::Steps(&READPATH) />
        <p class="md-pt-scope">
          <span class="md-mono md-pt-scope-label">"SCOPE"</span>
          <span class="md-pt-scope-text">{move || t("knowledge.pt-scope")}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
