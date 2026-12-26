//! 页头：眉标 + 30px 标题 + 等宽后缀 + 3 组派生计数 + 副标题 + 两档读法索引 +
//! 范围说明；右栏是 340px 架设剖面。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `87-antenna-installation.css`
//! 收紧到设计板，共享网格页头规则在 `09-page-head.css`。设计板的
//! `STATIC · 编译期` / `SIG · READ` / `NO CALC · 只读` 签名徽标按
//! 「设计期说明文字不进产品页」的口径不进产品。
//! 顺序与设计板一致：读法索引在前，范围说明在后（`<1024` 剖面落到两者之后）。

use leptos::prelude::*;

use super::figure::AiFigure;
use super::labels::{related_count_text, support_count_text, tip_count_text};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath, ReadPathItem};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

const READPATH: [ReadPathItem; 2] = [
  ("01", "knowledge.ai-readpath-support", "blue"),
  ("02", "knowledge.ai-readpath-gates", "accent"),
];

#[component]
pub(super) fn AiHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(support_count_text),
    Signal::derive(tip_count_text),
    Signal::derive(related_count_text),
  ];
  let side = ViewFn::from(|| view! { <AiFigure /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-ai-count md-mono",
        side: "md-ai-head-side",
      }
      kicker=TextValue::i18n("knowledge.ai-kicker")
      title=Signal::derive(move || t("shell.antenna-installation"))
      subtitle=Signal::derive(move || t("knowledge.height-guys-masts-towers"))
      suffix=InstrumentSuffix {
        class: "md-ai-title-en",
        text: Signal::derive(move || t("knowledge.ai-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-ai-head-main">
        <ModernReadPath path=ReadPath::TwoSteps(&READPATH) />
        <p class="md-ai-scope">
          <span class="md-mono md-ai-scope-label">"SCOPE"</span>
          <span class="md-ai-scope-text">{move || t("knowledge.ai-scope")}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
