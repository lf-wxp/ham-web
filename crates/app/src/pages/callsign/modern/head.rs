//! 页头：眉标 `OPERATING / CALLSIGN ANATOMY` + 30px 标题 + 等宽后缀 `CALLSIGN LAB` +
//! 副标题 + 范围说明；右栏是 4 枚派生计数标签（`12 解析字段 / 26 表行 / 6 条规则 /
//! 5 项 DX 判读`）。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `130-callsign.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标（`STATIC · 编译期` / `SIG · INDEX`）
//! 与 SCOPE 标签按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::labels::{dx_count_text, field_count_text, row_count_text, rule_count_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn ClsHead() -> impl IntoView {
  let side = ViewFn::from(|| {
    view! {
      <div class="md-cls-head-tags">
        <span class="md-cls-head-tag md-mono" data-tone="accent">
          {move || field_count_text()}
        </span>
        <span class="md-cls-head-tag md-mono" data-tone="blue">
          {move || row_count_text()}
        </span>
        <span class="md-cls-head-tag md-mono" data-tone="green">
          {move || rule_count_text()}
        </span>
        <span class="md-cls-head-tag md-mono" data-tone="gold">
          {move || dx_count_text()}
        </span>
      </div>
    }
  });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-cls-head-tag md-mono",
        side: "md-cls-head-side",
      }
      kicker=TextValue::i18n("knowledge.cls-kicker")
      title=Signal::derive(move || t("tools.callsign-knowledge"))
      subtitle=Signal::derive(move || t("radio.callsign-knowledge-hub"))
      suffix=InstrumentSuffix {
        class: "md-cls-title-en md-mono",
        text: Signal::derive(move || t("knowledge.cls-title-en")),
      }
      counts=InstrumentCounts::None
      side=side
    >
      <div class="md-cls-head-main">
        <p class="md-cls-scope">{move || t("knowledge.cls-scope")}</p>
      </div>
    </ModernInstrumentHead>
  }
}
