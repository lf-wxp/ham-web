//! 01 候选盘面板：说明 + 5 行短名单矩阵 + 读图小注。
//!
//! 桌面是 5 列矩阵（表头 + 行内对齐），≤1024 改成带行内标签的单列台账；
//! 特点与适用场景保留整句，不需要横向拖动。

use ham_web_core::practical_antennas::PRACTICAL_ROWS;
use leptos::prelude::*;

use super::labels::shortlist_meta_text;
use super::shortlist_row::PtShortlistRow;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PtShortlistPanel() -> impl IntoView {
  let rows = (0..PRACTICAL_ROWS.len())
    .map(|index| view! { <PtShortlistRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pt-shortlist"
      title_tag=PanelTitleTag::H2
      title_id="md-pt-shortlist-title"
      aria_labelledby="md-pt-shortlist-title"
      id="md-pt-shortlist"
      title=TextValue::i18n("knowledge.pt-shortlist-title")
      meta=TextValue::from(Signal::derive(shortlist_meta_text))
    >
      <p class="md-pt-intro">{move || t("knowledge.pt-shortlist-intro")}</p>
      <div
        class="md-pt-matrix"
        role="table"
        aria-label=move || t("knowledge.antenna-comparison")
      >
        <div class="md-pt-mhead" role="row">
          <span role="columnheader">{move || t("knowledge.pt-figure-legend-candidate")}</span>
          <span role="columnheader">{move || t("knowledge.pt-col-scheme")}</span>
          <span role="columnheader">{move || t("knowledge.features")}</span>
          <span role="columnheader">{move || t("knowledge.best-for")}</span>
          <span role="columnheader">{move || t("tools.nec-model-column")}</span>
        </div>
        <ol class="md-pt-rows" role="rowgroup">{rows}</ol>
      </div>
      <ModernPanelFoot>{move || t("knowledge.pt-shortlist-note")}</ModernPanelFoot>
    </ModernPanel>
  }
}
