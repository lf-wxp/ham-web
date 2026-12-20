//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 300px 双通道监看。
//!
//! 复用 `ModernPageHead`：标题行经 `badge` 插槽放「等宽后缀 + 派生计数」
//! （`display: contents` 让它们直接参与标题行的 flex 排布），双通道监看进
//! `actions`，范围说明经 `children` 落进共享网格；视觉取值由 `54-rtty.css`
//! 收紧到设计板，共享网格页头规则在 `09-page-head.css`。

use ham_web_core::rtty::{RTTY_FREQS, RTTY_MODES, RTTY_TIPS};
use leptos::prelude::*;

use super::monitor::Monitor;
use super::{freq_count_text, tip_count_text};
use crate::i18n::{mode_count_text, t};
use crate::kit_modern::{ModernCountSpans, ModernPageHead};
use crate::ui::TextValue;

#[component]
pub(super) fn RttyHead() -> impl IntoView {
  let badge = ViewFn::from(move || {
    let groups = vec![
      Signal::derive(|| mode_count_text(RTTY_MODES.len())),
      Signal::derive(|| freq_count_text(RTTY_FREQS.len())),
      Signal::derive(|| tip_count_text(RTTY_TIPS.len())),
    ];
    view! {
      <span class="md-rt-title-en">{move || t("knowledge.rt-title-en")}</span>
      <ModernCountSpans class="md-rt-count md-mono" groups=groups />
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-rt-head-side">
        <Monitor />
        <p class="md-rt-monitor-note">{move || t("knowledge.rt-monitor-note")}</p>
      </div>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("knowledge.rt-kicker")
      title=Signal::derive(move || t("knowledge.rt-title"))
      subtitle=Signal::derive(move || t("knowledge.radioteletype-phase-shift-keying"))
      badge=badge
      actions=actions
    >
      <p class="md-rt-scope">{move || t("knowledge.rt-scope")}</p>
    </ModernPageHead>
  }
}
