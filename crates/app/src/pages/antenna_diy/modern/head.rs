//! 页头：眉标 + 30px 标题 + 等宽后缀 + 3 组派生计数 + 副标题 + 三档读法索引 +
//! 范围说明；右栏是 `143/f ↔ 71.5/f` 领域标签与 340px 长度关系图。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `84-antenna-diy.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的 `STATIC · 编译期` / `SIG · READ`
//! 签名徽标按「设计期说明文字不进产品页」的口径不进产品，只保留公式领域标签。
//! 顺序与设计板一致：读法索引在前，范围说明在后（`<1024` 关系图落到两者之后）。

use leptos::prelude::*;

use super::head_side::AdHeadSide;
use super::labels::{build_count_text, segment_count_text, template_count_text};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath, ReadPathItem};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

const READPATH: [ReadPathItem; 3] = [
  ("01", "knowledge.ad-readpath-work", "accent"),
  ("02", "knowledge.ad-readpath-formula", "blue"),
  ("03", "knowledge.ad-readpath-solver", "green"),
];

#[component]
pub(super) fn AdHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(build_count_text),
    Signal::derive(template_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <AdHeadSide /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-ad-count md-mono",
        side: "md-ad-head-side",
      }
      kicker=TextValue::i18n("knowledge.ad-kicker")
      title=Signal::derive(move || t("shell.antenna-diy"))
      subtitle=Signal::derive(move || t("knowledge.dipole-gp-j-pole"))
      suffix=InstrumentSuffix {
        class: "md-ad-title-en",
        text: Signal::derive(move || t("knowledge.ad-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-ad-head-main">
        <ModernReadPath path=ReadPath::Steps(&READPATH) />
        <p class="md-ad-scope">
          <span class="md-mono md-ad-scope-label">"SCOPE"</span>
          <span class="md-ad-scope-text">{move || t("knowledge.ad-scope")}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
