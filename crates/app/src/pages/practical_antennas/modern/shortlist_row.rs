//! 01 候选盘的一行（P1–P5）：编号 / 拓扑图标与名称 / 特点 / 适用场景 / 求解器模型。
//!
//! 窄屏表头隐藏，每个字段上方显示行内标签（同一份 DOM，只换列数）。

use ham_web_core::practical_antennas::{PRACTICAL_ANTENNAS_TABLE, PRACTICAL_ROWS};
use leptos::prelude::*;

use super::glyph::PtGlyph;
use super::model_cell::PtModelCell;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn PtShortlistRow(index: usize) -> impl IntoView {
  let Some(row) = PRACTICAL_ROWS.get(index) else {
    return ().into_any();
  };
  let Some(&(name, feature, scene, template)) = PRACTICAL_ANTENNAS_TABLE.get(index) else {
    return ().into_any();
  };

  view! {
    <li
      class="md-pt-row"
      id=format!("md-pt-row-{}", row.key)
      data-tone=row.tone
      role="row"
    >
      <div class="md-pt-no" role="cell">
        <span class="md-mono">{row.no}</span>
      </div>
      <div class="md-pt-id" role="cell">
        <span class="md-pt-glyph">
          <PtGlyph kind=row.glyph />
        </span>
        <span class="md-pt-id-text">
          <b>{move || kt_tracked(name)}</b>
          <i class="md-mono">{row.en}</i>
        </span>
      </div>
      <div class="md-pt-cell" role="cell">
        <span class="md-pt-cell-label">{move || t("knowledge.features")}</span>
        <p>{move || kt_tracked(feature)}</p>
      </div>
      <div class="md-pt-cell" role="cell">
        <span class="md-pt-cell-label">{move || t("knowledge.best-for")}</span>
        <p class="md-pt-scene">{move || kt_tracked(scene)}</p>
      </div>
      <div class="md-pt-model" role="cell">
        <span class="md-pt-cell-label">{move || t("tools.nec-model-column")}</span>
        <PtModelCell template=template />
      </div>
    </li>
  }
  .into_any()
}
