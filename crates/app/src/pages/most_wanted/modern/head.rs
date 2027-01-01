//! 页头：眉标 + 30px 标题 + 等宽后缀 `RARITY BOARD` + 三组派生计数 + 副标题 + 导语 +
//! 三步读法 + 领域标签 + 范围说明；右栏是 360px 阶梯样本（`<1024` 落到下方铺满整宽）。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；设计板的签名徽标（`SIG · BROWSE`）按
//! 「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::head_main::RareHeadMain;
use super::labels::{entity_count_text, level_count_text, live_count_text};
use super::specimen::RareSpecimen;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn RareHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(entity_count_text),
    Signal::derive(level_count_text),
    Signal::derive(live_count_text),
  ];
  let side = ViewFn::from(|| view! { <RareSpecimen /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-rare-count md-mono",
        side: "md-rare-head-side",
      }
      kicker=TextValue::i18n("knowledge.rare-kicker")
      title=Signal::derive(move || t("shell.dxcc-most-wanted"))
      subtitle=Signal::derive(move || t("log.dxcc-most-wanted-list"))
      suffix=InstrumentSuffix {
        class: "md-rare-title-en",
        text: Signal::derive(move || t("knowledge.rare-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <RareHeadMain />
    </ModernInstrumentHead>
  }
}
