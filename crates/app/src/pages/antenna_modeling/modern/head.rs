//! 页头：眉标 + 30px 标题 + 等宽后缀 + 4 组派生计数 + 副标题 + 导语 + 四步读法索引 +
//! 带 `SCOPE` 标签的范围说明；右栏是 360px 建模链路。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `91-antenna-modeling.css`
//! 收紧到设计板，共享网格页头规则在 `09-page-head.css`。设计板的
//! `STATIC · 编译期` / `SIG · TOOLS` / `LOCAL · 本地公式` 签名徽标按
//! 「设计期说明文字不进产品页」的口径不进产品。
//! 顺序与设计板一致：导语 → 读法索引 → 范围说明（`<1024` 建模链路落到三者之后）。

use leptos::prelude::*;

use super::labels::{
  calculators_count_text, patterns_count_text, software_count_text, steps_count_text,
};
use super::pipeline::AmtPipeline;
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath, ReadPathItem};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

const READPATH: [ReadPathItem; 4] = [
  ("01", "tools.nec-jump-pattern", "accent"),
  ("02", "knowledge.amt-readpath-size", "blue"),
  ("03", "knowledge.amt-readpath-software", "green"),
  ("04", "knowledge.af-readpath-tips", "gold"),
];

#[component]
pub(super) fn AmtHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(software_count_text),
    Signal::derive(steps_count_text),
    Signal::derive(patterns_count_text),
    Signal::derive(calculators_count_text),
  ];
  let side = ViewFn::from(|| view! { <AmtPipeline /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-amt-count md-mono",
        side: "md-amt-head-side",
      }
      kicker=TextValue::i18n("knowledge.amt-kicker")
      title=Signal::derive(move || t("shell.antenna-modeling-title"))
      subtitle=Signal::derive(|| "EZNEC · MMANA-GAL · 4NEC2".to_owned())
      suffix=InstrumentSuffix {
        class: "md-amt-title-en",
        text: Signal::derive(move || t("knowledge.amt-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-amt-head-main">
        <p class="md-amt-intro">{move || t("knowledge.amt-intro")}</p>
        <ModernReadPath path=ReadPath::FourSteps(&READPATH) />
        <p class="md-amt-scope">
          <span class="md-mono md-amt-scope-label">"SCOPE"</span>
          <span class="md-amt-scope-text">{move || t("knowledge.amt-scope")}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
