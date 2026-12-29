//! 页头：眉标 + 30px 标题 + 等宽后缀 + 4 组派生计数 + 副标题 + 导语 + 三档读法索引 +
//! 范围说明；右栏是 380px 双链仪。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `102-transceiver.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标（`STATIC · 编译期` /
//! `SIG · READ` / `NO INPUT · 只读`）按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::READPATH;
use super::labels::{
  concept_count_text, intro_text, metric_count_text, segment_count_text, tip_count_text,
};
use super::rig::TrxRig;
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn TrxHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(metric_count_text),
    Signal::derive(concept_count_text),
    Signal::derive(tip_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <TrxRig /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-trx-count md-mono",
        side: "md-trx-head-side",
      }
      kicker=TextValue::i18n("knowledge.trx-kicker")
      title=Signal::derive(move || t("shell.transceivers"))
      subtitle=Signal::derive(move || t("knowledge.receiver-specs-superheterodyne-architecture"))
      suffix=InstrumentSuffix {
        class: "md-trx-title-en",
        text: Signal::derive(move || t("knowledge.trx-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-trx-head-main">
        <p class="md-trx-intro">{move || intro_text()}</p>
        <ModernReadPath path=ReadPath::Steps(&READPATH) />
        <p class="md-trx-scope">
          <span class="md-mono md-trx-scope-label" aria-hidden="true">
            {move || t("knowledge.anz-scope-label")}
          </span>
          <span class="md-trx-scope-text">{move || t("knowledge.trx-scope")}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
