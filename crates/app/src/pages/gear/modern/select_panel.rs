//! 02 选机台：A 类别（互斥）→ B 机型瓦片 + 对比顺序托盘 → C 用途预设与六轴权重条。
//!
//! 类别切换重置选中集为当前类别前 3 台；机型最多同时对比 4 台（选中顺序 = 列序）；
//! 预设只改轴集与权重，不改选中集与本地实测值。

use ham_web_core::gear::{GEAR_CATEGORIES, in_category};
use ham_web_core::gear_score::PRESETS;
use leptos::prelude::*;

use super::category_card::GearCategoryCard;
use super::compare_tray::GearCompareTray;
use super::labels::{
  select_intro_text, select_meta_text, step_category_meta_text, step_models_meta_text,
  step_presets_meta_text,
};
use super::model_tile::GearModelTile;
use super::preset_card::GearPresetCard;
use super::state::GearState;
use super::weight_bars::GearWeightBars;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn GearSelectPanel() -> impl IntoView {
  let state = GearState::use_state();
  let cats = GEAR_CATEGORIES
    .iter()
    .map(|&key| view! { <GearCategoryCard category=key /> })
    .collect_view();
  let presets = PRESETS
    .iter()
    .map(|preset| view! { <GearPresetCard preset=preset /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-gear-select-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-gear-select-title"
      aria_labelledby="md-gear-select-title"
      id="md-gear-select"
      title=TextValue::i18n("knowledge.gear-select-title")
      meta=TextValue::from(Signal::derive(select_meta_text))
    >
      <p class="md-gear-intro-p">{move || select_intro_text()}</p>

      <div class="md-gear-step">
        <div class="md-gear-step-head">
          <b class="md-mono" aria-hidden="true">"A"</b>
          <span>{move || t("knowledge.equipment-type")}</span>
          <i class="md-mono">{move || step_category_meta_text()}</i>
        </div>
        <div class="md-gear-cats">{cats}</div>
      </div>

      <div class="md-gear-step">
        <div class="md-gear-step-head">
          <b class="md-mono" aria-hidden="true">"B"</b>
          <span>{move || t("knowledge.gear-step-models")}</span>
          <i class="md-mono">
            {move || step_models_meta_text(&state.category.get(), state.selected.get().len())}
          </i>
        </div>
        <div class="md-gear-models">
          {move || {
            let cat = state.category.get();
            in_category(&cat)
              .into_iter()
              .map(|g| view! { <GearModelTile gear=g /> })
              .collect_view()
          }}
        </div>
        <GearCompareTray />
      </div>

      <div class="md-gear-step">
        <div class="md-gear-step-head">
          <b class="md-mono" aria-hidden="true">"C"</b>
          <span>{move || t("knowledge.weigh-by-use")}</span>
          <i class="md-mono">{move || step_presets_meta_text(state.preset.get())}</i>
        </div>
        <div class="md-gear-presets">{presets}</div>
        <GearWeightBars />
      </div>
    </ModernPanel>
  }
}
