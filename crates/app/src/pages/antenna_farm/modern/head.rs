//! 页头：眉标 + 30px 标题 + 等宽后缀 + 4 组派生计数 + 副标题 + 导语 +
//! 三档读法索引 + 范围说明；右栏是 360px 台站总图。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `88-antenna-farm.css`
//! 收紧到设计板，共享网格页头规则在 `09-page-head.css`。设计板的
//! `STATIC · 编译期` / `SIG · TOOLS` / `NO CALC · 只读` 签名徽标按
//! 「设计期说明文字不进产品页」的口径不进产品。
//! 顺序与设计板一致：导语 → 读法索引 → 范围说明（`<1024` 总图落到三者之后）。

use leptos::prelude::*;

use super::figure::AfFigure;
use super::labels::{
  after_count_text, factor_count_text, group_count_text, intro_text, tip_count_text,
};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath, ReadPathItem};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

const READPATH: [ReadPathItem; 3] = [
  ("01", "knowledge.af-readpath-figure", "accent"),
  ("02", "knowledge.af-readpath-factors", "green"),
  ("03", "knowledge.af-readpath-tips", "blue"),
];

#[component]
pub(super) fn AfHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(factor_count_text),
    Signal::derive(group_count_text),
    Signal::derive(tip_count_text),
    Signal::derive(after_count_text),
  ];
  let side = ViewFn::from(|| view! { <AfFigure /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-af-count md-mono",
        side: "md-af-head-side",
      }
      kicker=TextValue::i18n("knowledge.af-kicker")
      title=Signal::derive(move || t("shell.antenna-farms-title"))
      subtitle=Signal::derive(move || t("knowledge.multi-antenna-layouts-isolation"))
      suffix=InstrumentSuffix {
        class: "md-af-title-en",
        text: Signal::derive(move || t("knowledge.af-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-af-head-main">
        <p class="md-af-intro">{move || intro_text()}</p>
        <ModernReadPath path=ReadPath::Steps(&READPATH) />
        <p class="md-af-scope">
          <span class="md-mono md-af-scope-label">"SCOPE"</span>
          <span class="md-af-scope-text">{move || t("knowledge.af-scope")}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
