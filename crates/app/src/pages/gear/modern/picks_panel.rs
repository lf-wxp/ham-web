//! 01 按用途推荐：八张用途卡（P1–P8 / 用途 / 推荐机型 chip / 原句理由）。
//!
//! 卡片按 `GEAR_PICKS` 源顺序排列，不参与加权得分，也不与 02 的机型选择联动。

use ham_web_core::gear::GEAR_PICKS;
use leptos::prelude::*;

use super::labels::{picks_intro_text, picks_meta_text};
use super::pick_card::GearPickCard;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn GearPicksPanel() -> impl IntoView {
  let cards = (0..GEAR_PICKS.len())
    .map(|index| view! { <GearPickCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-gear-picks-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-gear-picks-title"
      aria_labelledby="md-gear-picks-title"
      id="md-gear-picks"
      title=TextValue::i18n("knowledge.gear-picks-title")
      meta=TextValue::from(Signal::derive(picks_meta_text))
    >
      <p class="md-gear-intro-p">{move || picks_intro_text()}</p>
      <div class="md-gear-picks-grid">{cards}</div>
    </ModernPanel>
  }
}
