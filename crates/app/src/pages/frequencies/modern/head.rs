//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 + 340px 频点分布。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，频点分布进右栏，
//! 范围说明作子节点；视觉取值由 `62-frequencies.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use ham_web_core::frequencies::{FREQ_GROUPS, note_count, total_freqs};
use leptos::prelude::*;

use super::distribution::DistributionPanel;
use super::{group_count_text, note_count_text, total_freq_count_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn FrHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(|| group_count_text(FREQ_GROUPS.len())),
    Signal::derive(|| total_freq_count_text(total_freqs())),
    Signal::derive(|| note_count_text(note_count())),
  ];
  let side = ViewFn::from(|| view! { <DistributionPanel /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-fr-count md-mono",
        side: "md-fr-head-side",
      }
      kicker=TextValue::i18n("knowledge.frq-kicker")
      title=Signal::derive(move || t("shell.common-frequencies"))
      subtitle=Signal::derive(move || t("knowledge.distress-and-emergency-beacons"))
      suffix=InstrumentSuffix {
        class: "md-fr-title-en",
        text: Signal::derive(move || t("knowledge.frq-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-fr-scope">{move || t("knowledge.frq-scope")}</p>
    </ModernInstrumentHead>
  }
}
