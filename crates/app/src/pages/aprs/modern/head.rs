//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 + 318px 台站链。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，台站链进右栏，
//! 范围说明作子节点；视觉取值由 `58-aprs.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use leptos::prelude::*;

use super::station_chain::StationChain;
use super::{chain_meta_text, freq_meta_text, uses_meta_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn AprHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(chain_meta_text),
    Signal::derive(freq_meta_text),
    Signal::derive(uses_meta_text),
  ];
  let side = ViewFn::from(|| view! { <StationChain /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-apr-count md-mono",
        side: "md-apr-head-side",
      }
      kicker=TextValue::i18n("knowledge.apr-kicker")
      title=Signal::derive(move || t("knowledge.aprs-automatic-position-reporting"))
      subtitle=Signal::derive(move || t("knowledge.position-tracking-weather-stations"))
      suffix=InstrumentSuffix {
        class: "md-apr-title-en",
        text: Signal::derive(move || t("knowledge.apr-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-apr-scope">{move || t("knowledge.apr-scope")}</p>
    </ModernInstrumentHead>
  }
}
