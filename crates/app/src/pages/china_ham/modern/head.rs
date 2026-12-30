//! 页头：眉标 + 标题 + 等宽后缀 `XW-2 / PMR 409` + 4 组派生计数
//! （`4 概念 · 6 转发器 · 6 维对比 · 4 要点`）+ 副标题 + 范围说明；
//! 右栏是 320px 频段归属梯。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；设计板的签名徽标（`STATIC · 编译期` /
//! `SIG · READ`）按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::band_ladder::ChmBandLadder;
use super::labels::{
  count_aspects_text, count_concepts_text, count_tips_text, count_transponders_text, scope_text,
};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn ChmHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(count_concepts_text),
    Signal::derive(count_transponders_text),
    Signal::derive(count_aspects_text),
    Signal::derive(count_tips_text),
  ];
  let side = ViewFn::from(|| view! { <ChmBandLadder /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-chm-count md-mono",
        side: "md-chm-head-side",
      }
      kicker=TextValue::i18n("knowledge.chm-kicker")
      title=Signal::derive(move || t("knowledge.china-ham"))
      subtitle=Signal::derive(move || t("knowledge.china-ham-subtitle"))
      suffix=InstrumentSuffix {
        class: "md-chm-title-en md-mono",
        text: Signal::derive(move || t("knowledge.chm-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-chm-head-main">
        <p class="md-chm-scope">{move || scope_text()}</p>
      </div>
    </ModernInstrumentHead>
  }
}
