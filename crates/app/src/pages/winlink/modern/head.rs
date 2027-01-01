//! 页头：眉标 + 30px 标题 + 等宽后缀 `RADIO EMAIL VIA RMS GATEWAY` + 3 组派生计数
//! （`6 概念 · 6 种调制 · 4 条要点`）+ 副标题 + 范围说明；右栏是 320px 邮件分发单。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；设计板的签名徽标（`STATIC · 编译期` /
//! `SIG · READ` / `NO INPUT · 只读` / `页尾 0 块`）按「设计期说明文字不进产品页」的口径
//! 不进产品。范围说明里的「不展开」加粗，其余句子保持读者语言。

use leptos::prelude::*;

use super::labels::{concept_count_text, mode_count_text, tip_count_text};
use super::slip::WinlinkSlip;
use crate::i18n::{t, tf_parts};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn WinlinkHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(concept_count_text),
    Signal::derive(mode_count_text),
    Signal::derive(tip_count_text),
  ];
  let side = ViewFn::from(|| view! { <WinlinkSlip /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-wlk-count md-mono",
        side: "md-wlk-head-side",
      }
      kicker=TextValue::i18n("knowledge.wlk-kicker")
      title=Signal::derive(move || t("knowledge.winlink-radio-email"))
      subtitle=Signal::derive(move || t("knowledge.send-and-receive-email"))
      suffix=InstrumentSuffix {
        class: "md-wlk-title-mod md-mono",
        text: Signal::derive(move || t("knowledge.wlk-title-mod")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-wlk-scope">
        {move || {
          let parts = tf_parts("knowledge.wlk-scope");
          let before = parts.first().cloned().unwrap_or_default();
          let after = parts.get(1).cloned().unwrap_or_default();
          view! {
            {before}
            <b>{move || t("knowledge.wlk-scope-not")}</b>
            {after}
          }
        }}
      </p>
    </ModernInstrumentHead>
  }
}
