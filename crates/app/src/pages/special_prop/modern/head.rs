//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 + 340px 三层分层仪。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，三层分层仪进右栏，
//! 范围说明作子节点；视觉取值由 `67-special-prop.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use ham_web_core::special_prop::{SP_GROUPS, SPECIAL_MODES, text_count};
use leptos::prelude::*;

use super::section::SpSection;
use super::{item_count_text, layer_count_text, mode_count_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn SpHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(|| mode_count_text(SPECIAL_MODES.len())),
    Signal::derive(|| layer_count_text(SP_GROUPS.len())),
    Signal::derive(|| item_count_text(text_count())),
  ];
  let side = ViewFn::from(|| view! { <SpSection /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-sp-count md-mono",
        side: "md-sp-head-side",
      }
      kicker=TextValue::i18n("knowledge.sp-kicker")
      title=Signal::derive(move || t("shell.special-propagation-title"))
      subtitle=Signal::derive(move || t("radio.eme-meteor-scatter-aurora"))
      suffix=InstrumentSuffix {
        class: "md-sp-title-en",
        text: Signal::derive(move || t("knowledge.sp-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-sp-scope">{move || t("knowledge.sp-scope")}</p>
    </ModernInstrumentHead>
  }
}
