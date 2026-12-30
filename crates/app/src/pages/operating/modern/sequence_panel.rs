//! 01 通联流程：四拍阶段卡（CALL / REPLY / EXCHANGE / CLOSE），第 1 条用发信屏。
//!
//! 四条顺序照 `CONTACT_STEPS` / `OP_STEP_META`；步骤名与说明逐字经 `kt_tracked`
//! 走知识库词典。四拍只表示顺序，不标时长、不画进度。

use ham_web_core::operating::CONTACT_STEPS;
use leptos::prelude::*;

use super::labels::seq_meta_text;
use super::step_card::OpStepCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn OpSequencePanel() -> impl IntoView {
  let steps = (0..CONTACT_STEPS.len())
    .map(|index| view! { <OpStepCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-op-seq-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-op-seq-title"
      aria_labelledby="md-op-seq-title"
      id="md-op-seq"
      title=TextValue::i18n("knowledge.op-seq-title")
      meta=TextValue::from(Signal::derive(seq_meta_text))
    >
      <p class="md-op-lead">{move || t("knowledge.op-seq-intro")}</p>
      <ol class="md-op-seq-list">{steps}</ol>
    </ModernPanel>
  }
}
