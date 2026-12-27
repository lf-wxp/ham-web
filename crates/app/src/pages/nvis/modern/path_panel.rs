//! 01 垂直路径面板：左剖面示意（SVG + 三项图例 + 读图注）+ 右 NVIS / 原理两张概念卡
//! 与三步读法卡。
//!
//! 剖面只表达形态，不按距离比例；概念卡逐字取自 `NVIS_CONCEPTS`；三步读法只把
//! 原理原句拆开读，不是新计算。

use leptos::prelude::*;

use super::concept_card::NvisConceptCard;
use super::flow_card::NvisFlowCard;
use super::labels::{legend_cover_text, path_aria_text, path_meta_text};
use super::path_svg::NvisPathSvg;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn NvisPathPanel() -> impl IntoView {
  view! {
    <ModernPanel
      title_tag=PanelTitleTag::H2
      title_id="md-nvis-path-title"
      aria_labelledby="md-nvis-path-title"
      id="md-nvis-path"
      title=TextValue::i18n("knowledge.nvis-path-title")
      meta=TextValue::from(Signal::derive(path_meta_text))
    >
      <div class="md-nvis-path-body">
        <div class="md-nvis-path-figure">
          <div role="img" aria-label=path_aria_text>
            <NvisPathSvg />
          </div>
          <div
            class="md-nvis-legend"
            role="list"
            aria-label=move || t("knowledge.lc-band-rule-tag")
          >
            <span role="listitem">
              <i data-key="sky"></i>
              {move || t("knowledge.nvis-legend-sky")}
            </span>
            <span role="listitem">
              <i data-key="beam"></i>
              {move || t("knowledge.nvis-legend-beam")}
            </span>
            <span role="listitem">
              <i data-key="cover"></i>
              {move || legend_cover_text()}
            </span>
          </div>
          <p class="md-nvis-figure-note">{move || t("knowledge.nvis-path-note")}</p>
        </div>
        <div class="md-nvis-path-main">
          <NvisConceptCard index=0 />
          <NvisConceptCard index=1 />
          <NvisFlowCard />
        </div>
      </div>
    </ModernPanel>
  }
}
