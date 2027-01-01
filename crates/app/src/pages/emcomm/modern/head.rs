//! 页头：眉标 + 30px 标题 + 等宽后缀 `应急 / EMCOMM` + 3 组派生计数
//! （`6 个概念 · 4 条频率 · 5 条纪律`）+ 副标题 + 范围说明；右栏是 300px 值班台卡。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；样式取值由 `125-emcomm.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标（`STATIC · 编译期` /
//! `SIG · READ` / `NO INPUT · 只读`）按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::crest::EmcommCrest;
use super::labels::{concept_count_text, freq_count_text, rule_count_text};
use crate::i18n::{t, tf_parts};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn EmcommHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(concept_count_text),
    Signal::derive(freq_count_text),
    Signal::derive(rule_count_text),
  ];
  let side = ViewFn::from(|| view! { <EmcommCrest /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-ew-count md-mono",
        side: "md-ew-head-side",
      }
      kicker=TextValue::i18n("knowledge.emcomm-kicker")
      title=Signal::derive(move || t("shell.emergency-comms-title"))
      subtitle=Signal::derive(move || t("knowledge.ares-amateur-emergency-service"))
      suffix=InstrumentSuffix {
        class: "md-ew-title-mod md-mono",
        text: Signal::derive(move || t("knowledge.emcomm-title-mod")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-ew-scope">
        {move || {
          let parts = tf_parts("knowledge.emcomm-scope");
          let part = |i: usize| parts.get(i).cloned().unwrap_or_default();
          view! {
            {part(0)}
            <a href="/radiogram">{move || t("knowledge.emcomm-link-nts")}</a>
            {part(1)}
            <a href="/portable">{move || t("knowledge.emcomm-link-portable")}</a>
            {part(2)}
          }
        }}
      </p>
    </ModernInstrumentHead>
  }
}
