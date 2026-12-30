//! 页头：眉标 + 30px 标题 + 等宽后缀 + 6 组派生计数 + 副标题 + 范围说明（含生成器出口）；
//! 右栏是样例报头。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `110-radiogram.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标（`STATIC · 编译期` /
//! `SIG · TOOLS`）按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::head_side::RgHeadSide;
use super::labels::{
  format_count_text, hx_count_text, ics_count_text, preamble_count_text, precedence_count_text,
  tip_count_text,
};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn RgHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(format_count_text),
    Signal::derive(preamble_count_text),
    Signal::derive(precedence_count_text),
    Signal::derive(hx_count_text),
    Signal::derive(ics_count_text),
    Signal::derive(tip_count_text),
  ];
  let side = ViewFn::from(|| view! { <RgHeadSide /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-rg-count md-mono",
        side: "md-rg-head-side",
      }
      kicker=TextValue::i18n("knowledge.rg-kicker")
      title=Signal::derive(move || t("knowledge.radiogram"))
      subtitle=Signal::derive(move || t("knowledge.radiogram-subtitle"))
      suffix=InstrumentSuffix {
        class: "md-rg-title-en",
        text: Signal::derive(move || t("knowledge.rg-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-rg-scope">
        {move || t("knowledge.rg-scope-lead")}
        <a class="md-link" href="/tools#radiogram">
          {move || t("knowledge.rg-scope-link")}
        </a>
        {move || t("knowledge.rg-scope-tail")}
      </p>
    </ModernInstrumentHead>
  }
}
