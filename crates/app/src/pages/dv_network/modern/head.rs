//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 300px 两族分列卡。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，两族分列卡进右栏，
//! 范围说明作子节点；视觉取值由 `53-dv-network.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use leptos::prelude::*;

use super::families_card::FamiliesCard;
use super::{SUMMARY, count_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn DvnHead() -> impl IntoView {
  let groups: Vec<Signal<String>> = SUMMARY
    .into_iter()
    .map(|(kind, count)| Signal::derive(move || count_text(kind, count)))
    .collect();
  let side = ViewFn::from(|| view! { <FamiliesCard /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-dvn-count md-mono",
        side: "md-dvn-head-side",
      }
      kicker=TextValue::i18n("knowledge.dvn-kicker")
      title=Signal::derive(move || t("shell.digital-voice"))
      subtitle=Signal::derive(move || t("knowledge.d-star-dmr-digital"))
      suffix=InstrumentSuffix {
        class: "md-dvn-title-en",
        text: Signal::derive(move || t("knowledge.dvn-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-dvn-scope">{move || t("knowledge.dvn-scope")}</p>
    </ModernInstrumentHead>
  }
}
