//! 三体系对照矩阵：提示行 + 可横向滚动的语义表（3 序位 × 3 体系）+ 面板脚注。
//! 序位对齐只是呈现分组，提示行明写「非官方等价认定」；单元格逐字照录 core。

use leptos::prelude::*;

use super::emphasis::EmphasisSentence;
use super::tier_row::TierRow;
use super::{SYSTEM_META, SYSTEMS, TIERS, matrix_meta_text};
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon, ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn MatrixPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(matrix_meta_text));

  view! {
    <ModernPanel
      class="md-ec-matrix"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.exam-comparison-matrix-panel")
      meta=meta
    >
      <div class="md-ec-matrix-note">
        <ModernIcon kind=MIcon::Info />
        <span>
          <EmphasisSentence
            text_key="knowledge.exam-comparison-matrix-note"
            emphasis_key="knowledge.exam-comparison-matrix-note-em"
          />
        </span>
        <span class="md-ec-matrix-note-tag md-mono">
          {move || t("knowledge.exam-comparison-matrix-note-tag")}
        </span>
      </div>
      <div
        class="md-ec-matrix-scroll"
        tabindex="0"
        role="region"
        aria-label=move || t("knowledge.exam-comparison-matrix-aria")
      >
        <div
          class="md-ec-grid"
          role="table"
          aria-label=move || t("knowledge.exam-comparison-table-aria")
        >
          <div class="md-ec-grid-head" role="row">
            <div class="md-ec-tier-head md-mono" role="columnheader">
              {move || t("knowledge.exam-comparison-tier-head")}
            </div>
            {SYSTEMS
              .iter()
              .zip(SYSTEM_META.iter())
              .map(|(system, meta)| {
                view! {
                  <div class="md-ec-sys-head" role="columnheader">
                    <span class="md-ec-sys-code md-mono">{meta.code}</span>
                    <span class="md-ec-sys-country">
                      {move || crate::data::kt_tracked(system.country)}
                    </span>
                    <span class="md-ec-sys-title">
                      {move || crate::data::kt_tracked(system.title)}
                    </span>
                    <super::state_badge::StateBadge home=meta.home />
                  </div>
                }
              })
              .collect_view()}
          </div>
          {TIERS
            .iter()
            .enumerate()
            .map(|(tier_index, tier)| {
              view! { <TierRow tier=tier tier_index=tier_index /> }
            })
            .collect_view()}
        </div>
      </div>
      <div class="md-ec-matrix-foot">
        {move || t("knowledge.exam-comparison-matrix-foot")}
      </div>
    </ModernPanel>
  }
}
