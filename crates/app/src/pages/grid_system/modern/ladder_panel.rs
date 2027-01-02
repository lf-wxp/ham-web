//! 02 精度阶梯面板：左缩放台（2×2 缩放格 + 读图提示）+ 右 4 行层级账簿。

use ham_web_core::grid_system::GRID_LEVELS;
use leptos::prelude::*;

use super::labels::{ladder_foot_text, ladder_meta_text, zoom_note_text};
use super::level_row::GrLevelRow;
use super::zoom_figure::GrZoomFigure;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn GrLadderPanel() -> impl IntoView {
  let levels = GRID_LEVELS.len();
  let zooms = (0..levels)
    .map(|index| view! { <GrZoomFigure index=index /> })
    .collect_view();
  let rows = (0..levels)
    .map(|index| view! { <GrLevelRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-gr-ladder"
      title_tag=PanelTitleTag::H2
      title_id="md-gr-ladder-title"
      aria_labelledby="md-gr-ladder-title"
      id="md-gr-ladder"
      title=TextValue::i18n("knowledge.gr-ladder-title")
      meta=TextValue::from(Signal::derive(ladder_meta_text))
    >
      <div class="md-gr-ladder-body">
        <div class="md-gr-zoom">
          <div class="md-gr-zoom-head">
            <span>{move || t("knowledge.gr-zoom-title")}</span>
            <span class="md-mono">{move || t("knowledge.gr-zoom-sub")}</span>
          </div>
          <div class="md-gr-zoom-grid">{zooms}</div>
          <p class="md-gr-zoom-note">{move || zoom_note_text()}</p>
        </div>
        <ol class="md-gr-levels">{rows}</ol>
      </div>
      <ModernPanelFoot>{move || ladder_foot_text()}</ModernPanelFoot>
    </ModernPanel>
  }
}
