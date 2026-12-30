//! 01 FM 卫星通联步骤：六拍是一条时间线（相位条 + 6 张步骤卡）。
//!
//! 相位只表示阅读顺序，不是真实时刻；六张卡按 1 : 2 : 2 : 1 的相位分组落位，
//! `>=1024` 六列、`720–1023` 三列 × 2 行（每卡显示相位短标签）、`<720` 单列。

use ham_web_core::sat_operation::FM_STEPS;
use leptos::prelude::*;

use super::labels::{steps_meta_text, steps_title_text};
use super::phase_bar::SoPhaseBar;
use super::step_card::SoStepCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn SoStepsPanel() -> impl IntoView {
  let cards = (0..FM_STEPS.len())
    .map(|index| view! { <SoStepCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-so-steps-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-so-steps-title"
      aria_labelledby="md-so-steps-title"
      id="md-so-steps"
      title=TextValue::from(Signal::derive(steps_title_text))
      meta=TextValue::from(Signal::derive(steps_meta_text))
    >
      <p class="md-so-lead">{move || t("knowledge.so-steps-intro")}</p>
      <SoPhaseBar />
      <div
        class="md-so-step-rail"
        role="list"
        aria-label=move || t("knowledge.so-steps-aria")
      >
        {cards}
      </div>
    </ModernPanel>
  }
}
