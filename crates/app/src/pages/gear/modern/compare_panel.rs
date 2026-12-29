//! 03 对比台：雷达 + 得分并排，下方三组参数对比表、窄屏提示与三段表下注释。
//!
//! 一台都没选时只显示「请至少选择一台机型进行对比。」；A 类别与 C 预设仍可操作。
//! 表下三段注释沿用产品的口径：客观规格免责、评测文章入口、高亮口径 + Sherwood 来源。

use ham_web_core::gear_rx;
use leptos::prelude::*;

use super::compare_table::GearCompareTable;
use super::labels::{compare_intro_text, compare_meta_text, table_hint_text};
use super::radar_card::GearRadarCard;
use super::score_card::GearScoreCard;
use super::state::GearState;
use crate::i18n::{t, tf};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn GearComparePanel() -> impl IntoView {
  let state = GearState::use_state();

  view! {
    <ModernPanel
      class="md-gear-compare-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-gear-compare-title"
      aria_labelledby="md-gear-compare-title"
      id="md-gear-compare"
      title=TextValue::i18n("knowledge.gear-compare-title")
      meta=TextValue::from(Signal::derive(move || {
        compare_meta_text(state.models.get().len(), state.preset.get())
      }))
    >
      <p class="md-gear-intro-p">{move || compare_intro_text()}</p>
      {move || {
        if state.models.get().is_empty() {
          return view! {
            <p class="md-gear-empty">{move || t("knowledge.select-at-least-one")}</p>
          }
            .into_any();
        }
        view! {
          <div class="md-gear-compare-top">
            <GearRadarCard />
            <GearScoreCard />
          </div>
          <GearCompareTable />
          <p class="md-gear-tablehint">
            <span class="md-mono">{move || t("knowledge.gear-table-hint-label")}</span>
            {move || table_hint_text(state.models.get().len())}
          </p>
          <div class="md-gear-tablenotes">
            <p>{move || t("knowledge.this-table-compiles-objective")}</p>
            <p>
              {move || t("knowledge.rig-reviews-link")}
              " "
              <a href="/rig-reviews">{move || t("knowledge.rig-reviews")}</a>
            </p>
            <p>
              {move || t("knowledge.best-marked")}
              " "
              {move || {
                let source = format!("{}({})", gear_rx::SOURCE, gear_rx::CHECKED_ON);
                tf("knowledge.rx-metrics-from", &[&source])
              }}
              " "
              <a href=gear_rx::SOURCE_URL target="_blank" rel="noopener noreferrer">
                {gear_rx::SOURCE_URL}
              </a>
            </p>
          </div>
        }
          .into_any()
      }}
    </ModernPanel>
  }
}
