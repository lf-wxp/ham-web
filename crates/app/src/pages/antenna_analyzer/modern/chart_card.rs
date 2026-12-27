//! 02 左侧圆图卡：头行（`Γ 平面 / SMITH CHART` + `示意 · 非测量`）+ 大圆图 +
//! 四枚读法 chip + 读图注。
//!
//! 大圆图是语义图（`role="img"` + 完整 `aria-label`）；读法 chip 的 01–04 与右侧四条概念
//! 和页头图例一一对应，只是四条概念的排列顺序（先圆心 → 再看距离 → 最后上下半），
//! 不新增判据或读数。

use ham_web_core::antenna_analyzer::{ANALYZER_CONCEPT_META, SMITH_CONCEPTS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::chart_svg::AnzChartSvg;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AnzChartCard() -> impl IntoView {
  let read = SMITH_CONCEPTS
    .iter()
    .enumerate()
    .map(|(index, &(term, _))| {
      let no = format_ordinal(index);
      let tone = ANALYZER_CONCEPT_META
        .get(index)
        .map_or("blue", |meta| meta.tone);
      view! {
        <span role="listitem" data-tone=tone>
          <b class="md-mono">{no}</b>
          {move || kt_tracked(term)}
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-anz-chart-wrap">
      <div class="md-anz-card-head">
        <span>{move || t("knowledge.anz-chart-head")}</span>
        <span class="md-mono">{move || t("knowledge.at-sweep-flag")}</span>
      </div>
      <div class="md-anz-chart-body">
        <AnzChartSvg />
      </div>
      <div
        class="md-anz-chart-read"
        role="list"
        aria-label=move || t("knowledge.anz-chart-read-aria")
      >
        {read}
      </div>
      <p class="md-anz-card-note">{move || t("knowledge.anz-chart-note")}</p>
    </div>
  }
}
