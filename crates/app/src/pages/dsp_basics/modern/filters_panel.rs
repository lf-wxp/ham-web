//! 滤波器面板：通用滤波器（FIR / IIR）与专用滤波器（匹配 / 抗混叠·重建）两组卡片。
//!
//! 类型 / 特点 / 说明逐字照录 `FILTER_TYPES`；四格读数是说明原文的取值重排，
//! 相位 / 相关峰 / 低通小图只表达原文所述方向。

use ham_web_core::dsp_basics::FilterGroup;
use leptos::prelude::*;

use super::filter_group::FilterGroupBlock;
use super::filters_meta_text;
use super::panel_foot::PanelFoot;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn FiltersPanel() -> impl IntoView {
  let groups = (0..FilterGroup::ALL.len())
    .map(|position| view! { <FilterGroupBlock position=position /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-dsp-filters-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.dsp-filters-panel")
      meta=TextValue::from(Signal::derive(filters_meta_text))
    >
      <div class="md-dsp-filters">{groups}</div>
      <PanelFoot>{move || t("knowledge.dsp-filters-foot")}</PanelFoot>
    </ModernPanel>
  }
}
