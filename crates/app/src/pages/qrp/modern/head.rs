//! 页头：眉标 + 30px 标题 + 等宽后缀 `低功率 / QRP` + 3 组派生计数
//! （`5 个概念 · 4 件设备 · 4 条要点`）+ 副标题 + 范围说明；右栏是 300px 功率读数卡。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；样式取值由 `121-qrp.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标（`STATIC · 编译期` /
//! `SIG · READ` / `NO INPUT · 只读`）按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::crest::QrpCrest;
use super::labels::{concept_count_text, rig_count_text, tip_count_text};
use crate::i18n::{t, tf_parts};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn QrpHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(concept_count_text),
    Signal::derive(rig_count_text),
    Signal::derive(tip_count_text),
  ];
  let side = ViewFn::from(|| view! { <QrpCrest /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-qrp-count md-mono",
        side: "md-qrp-head-side",
      }
      kicker=TextValue::i18n("knowledge.qrp-kicker")
      title=Signal::derive(move || t("shell.qrp-title"))
      subtitle=Signal::derive(move || t("knowledge.the-qrp-mindset-operating"))
      suffix=InstrumentSuffix {
        class: "md-qrp-title-mod md-mono",
        text: Signal::derive(move || t("knowledge.qrp-title-mod")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-qrp-scope">
        {move || {
          let parts = tf_parts("knowledge.qrp-scope");
          let part = |i: usize| parts.get(i).cloned().unwrap_or_default();
          view! {
            {part(0)}
            <a href="/operating">{move || t("shell.operating-practice")}</a>
            {part(1)}
            <a href="/portable">{move || t("shell.sota-pota")}</a>
            {part(2)}
            <a href="/transceiver">{move || t("shell.transceivers")}</a>
            {part(3)}
          }
        }}
      </p>
    </ModernInstrumentHead>
  }
}
