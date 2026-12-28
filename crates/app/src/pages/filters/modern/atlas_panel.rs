//! 01 器件类型：说明 + 三项图例 + A 频率门 / B 专用器件两组曲线卡。
//!
//! 说明与图例只给读图提示：色块 = 通带、曲线 = 原文描述的形状（示意）、摘词 = 原句里
//! 出现的用途词；不搬设计板脚注里的来源 / 派生说明。

use ham_web_core::filters::FILTER_GROUPS;
use leptos::prelude::*;

use super::labels::atlas_meta_text;
use super::type_group::FltTypeGroup;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn FltAtlasPanel() -> impl IntoView {
  let groups = (0..FILTER_GROUPS.len())
    .map(|index| view! { <FltTypeGroup group_index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-flt-atlas-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-flt-atlas-title"
      aria_labelledby="md-flt-atlas-title"
      id="md-flt-atlas"
      title=TextValue::i18n("knowledge.flt-atlas-title")
      meta=TextValue::from(Signal::derive(atlas_meta_text))
    >
      <p class="md-flt-panel-intro">{move || t("knowledge.flt-atlas-intro")}</p>
      <div class="md-flt-legend" role="list" aria-label=move || t("knowledge.flt-legend-aria")>
        <span role="listitem" data-kind="pass">
          <i aria-hidden="true"></i>
          {move || t("knowledge.flt-legend-pass")}
        </span>
        <span role="listitem" data-kind="line">
          <i aria-hidden="true"></i>
          {move || t("knowledge.flt-legend-line")}
        </span>
        <span role="listitem" data-kind="chip">
          <i aria-hidden="true"></i>
          {move || t("knowledge.flt-legend-chip")}
        </span>
      </div>
      <div class="md-flt-groups">{groups}</div>
    </ModernPanel>
  }
}
