//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 300px 双通道监看。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，监看与注进右栏，
//! 范围说明作子节点；视觉取值由 `54-rtty.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use ham_web_core::rtty::{RTTY_FREQS, RTTY_MODES, RTTY_TIPS};
use leptos::prelude::*;

use super::monitor::Monitor;
use super::{freq_count_text, tip_count_text};
use crate::i18n::{mode_count_text, t};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn RttyHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(|| mode_count_text(RTTY_MODES.len())),
    Signal::derive(|| freq_count_text(RTTY_FREQS.len())),
    Signal::derive(|| tip_count_text(RTTY_TIPS.len())),
  ];
  let side = ViewFn::from(|| {
    view! {
      <Monitor />
      <p class="md-rt-monitor-note">{move || t("knowledge.rt-monitor-note")}</p>
    }
  });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-rt-count md-mono",
        side: "md-rt-head-side",
      }
      kicker=TextValue::i18n("knowledge.rt-kicker")
      title=Signal::derive(move || t("knowledge.rt-title"))
      subtitle=Signal::derive(move || t("knowledge.radioteletype-phase-shift-keying"))
      suffix=InstrumentSuffix {
        class: "md-rt-title-en",
        text: Signal::derive(move || t("knowledge.rt-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-rt-scope">{move || t("knowledge.rt-scope")}</p>
    </ModernInstrumentHead>
  }
}
