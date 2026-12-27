//! 页头：眉标 + 30px 标题 + 等宽后缀 + 3 组派生计数 + 副标题 + 范围说明 + 三格读数；
//! 右栏是 340px 天顶覆盖盘。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `92-nvis.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的 `STATIC · 编译期` / `SIG · READ`
//! 签名徽标按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::disc::NvisDisc;
use super::facts::NvisFacts;
use super::labels::{concept_count_text, record_count_text, tip_count_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn NvisHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(concept_count_text),
    Signal::derive(tip_count_text),
    Signal::derive(record_count_text),
  ];
  let side = ViewFn::from(|| view! { <NvisDisc /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-nvis-count md-mono",
        side: "md-nvis-head-side",
      }
      kicker=TextValue::i18n("knowledge.nvis-kicker")
      title=Signal::derive(move || t("shell.nvis"))
      subtitle=Signal::derive(move || t("radio.antenna-techniques-for-close"))
      suffix=InstrumentSuffix {
        class: "md-nvis-title-en",
        text: Signal::derive(move || t("knowledge.nvis-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-nvis-head-main">
        <p class="md-nvis-scope">{move || t("knowledge.nvis-scope")}</p>
        <NvisFacts />
      </div>
    </ModernInstrumentHead>
  }
}
