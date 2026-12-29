//! 页头右栏的机型矩阵：6 行类别、23 个型号槽；有接收机实测的 8 台在槽右上角带绿点。
//!
//! 矩阵只是名册（不点击、不写价格与读数）：行序照 `GEAR_CATEGORIES`，槽序照 `GEAR`。

use ham_web_core::gear::GEAR_CATEGORIES;
use leptos::prelude::*;

use super::labels::{matrix_aria_text, matrix_meta_text, matrix_note_text};
use super::matrix_row::GearMatrixRow;
use crate::i18n::t;

#[component]
pub(super) fn GearMatrix() -> impl IntoView {
  let rows = GEAR_CATEGORIES
    .iter()
    .map(|&key| view! { <GearMatrixRow category=key /> })
    .collect_view();

  view! {
    <div class="md-gear-matrix" role="group" aria-label=matrix_aria_text>
      <div class="md-gear-matrix-head">
        <span>{move || t("knowledge.gear-matrix-title")}</span>
        <span class="md-mono">{move || matrix_meta_text()}</span>
      </div>
      <div class="md-gear-matrix-body">{rows}</div>
      <p class="md-gear-matrix-note">{move || matrix_note_text()}</p>
    </div>
  }
}
