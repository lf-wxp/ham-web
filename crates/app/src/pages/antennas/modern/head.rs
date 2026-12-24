//! 页头：眉标 + 30px 标题 + 等宽后缀 + 3 组派生计数 + 副标题 + 范围说明 + 360px 增益量级尺。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，量级尺进右栏，
//! 范围说明作子节点；视觉取值由 `75-antennas.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use ham_web_core::antennas::{ANTENNA_FAMILIES, ANTENNA_THEORY, ANTENNAS};
use leptos::prelude::*;

use super::gain_ruler::GainRuler;
use super::{family_count_text, scope_text, theory_count_text, type_total_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn AnHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(|| type_total_text(ANTENNAS.len())),
    Signal::derive(|| family_count_text(ANTENNA_FAMILIES.len())),
    Signal::derive(|| theory_count_text(ANTENNA_THEORY.len())),
  ];
  let side = ViewFn::from(|| view! { <GainRuler /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-an-count md-mono",
        side: "md-an-head-side",
      }
      kicker=TextValue::i18n("knowledge.an-kicker")
      title=Signal::derive(move || t("shell.antenna-types"))
      subtitle=Signal::derive(move || t("knowledge.common-amateur-antennas-diagrams"))
      suffix=InstrumentSuffix {
        class: "md-an-title-en",
        text: Signal::derive(move || t("knowledge.an-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-an-scope">{move || scope_text()}</p>
    </ModernInstrumentHead>
  }
}
