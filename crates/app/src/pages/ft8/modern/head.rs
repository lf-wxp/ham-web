//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 60 秒时隙盘。
//!
//! 复用 `ModernPageHead`：标题行经 `badge` 插槽放「等宽后缀 + 派生计数」
//! （`display: contents` 让它们直接参与标题行的 flex 排布），时隙盘进 `actions`，
//! 范围说明经 `children` 落进共享网格；视觉取值由 `55-ft8.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。

use ham_web_core::ft8::{FT8_CONCEPTS, FT8_FREQS, FT8_TIPS};
use leptos::prelude::*;

use super::slot_wheel::SlotWheel;
use super::{
  FT8_TOOLS, concept_count_text, freq_count_text, tip_count_text, title_en_text, tool_count_text,
};
use crate::i18n::t;
use crate::kit_modern::{ModernCountSpans, ModernPageHead};
use crate::ui::TextValue;

#[component]
pub(super) fn Ft8Head() -> impl IntoView {
  let badge = ViewFn::from(move || {
    let groups = vec![
      Signal::derive(|| concept_count_text(FT8_CONCEPTS.len())),
      Signal::derive(|| freq_count_text(FT8_FREQS.len())),
      Signal::derive(|| tip_count_text(FT8_TIPS.len())),
      Signal::derive(|| tool_count_text(FT8_TOOLS.len())),
    ];
    view! {
      <span class="md-ft8-title-en md-mono">{move || title_en_text()}</span>
      <ModernCountSpans class="md-ft8-count md-mono" groups=groups />
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-ft8-head-side">
        <SlotWheel />
        <p class="md-ft8-wheel-note">{move || t("knowledge.ft8-wheel-note")}</p>
      </div>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("knowledge.ft8-kicker")
      title=Signal::derive(move || t("knowledge.ft8-title"))
      subtitle=Signal::derive(move || t("knowledge.weak-signal-digital-modes"))
      badge=badge
      actions=actions
    >
      <p class="md-ft8-scope">{move || t("knowledge.ft8-scope")}</p>
    </ModernPageHead>
  }
}
