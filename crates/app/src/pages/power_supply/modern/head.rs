//! 页头：眉标 + 30px 标题 + 等宽后缀 + 4 组派生计数 + 副标题 + 导语 + 三档读法索引 +
//! 范围说明；右栏是 320px 母线示意与读图注。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `101-power-supply.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标（`STATIC · 编译期` / `SIG · TOOLS` /
//! `13.8V 母线`）按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::READPATH;
use super::head_side::PwsHeadSide;
use super::labels::{
  check_count_text, concept_count_text, intro_text, segment_count_text, type_count_text,
};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn PwsHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(type_count_text),
    Signal::derive(concept_count_text),
    Signal::derive(check_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <PwsHeadSide /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-pws-count md-mono",
        side: "md-pws-head-side",
      }
      kicker=TextValue::i18n("knowledge.pws-kicker")
      title=Signal::derive(move || t("shell.power-supplies"))
      subtitle=Signal::derive(move || t("tools.linear-supplies-switch-mode"))
      suffix=InstrumentSuffix {
        class: "md-pws-title-en",
        text: Signal::derive(move || t("knowledge.pws-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-pws-head-main">
        <p class="md-pws-intro">{move || intro_text()}</p>
        <ModernReadPath path=ReadPath::Steps(&READPATH) />
        <p class="md-pws-scope">
          <span class="md-mono md-pws-scope-label" aria-hidden="true">
            {move || t("knowledge.anz-scope-label")}
          </span>
          <span class="md-pws-scope-text">{move || t("knowledge.pws-scope")}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
