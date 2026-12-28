//! 页头右栏的六格响应矩阵：3 × 2 格放六种器件的迷你响应曲线（`<480` 转 2 × 3）。
//!
//! 先建立「通什么、阻什么」的直觉：曲线只画通与阻的相对位置，底部读图注说明不标
//! 频率、带宽、衰减或元件值。整块是只读列表（`role="list"`），没有 hover 或焦点。

use ham_web_core::filters::FILTER_TYPE_META;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::matrix_cell::FltMatrixCell;
use crate::i18n::t;

#[component]
pub(super) fn FltMatrix() -> impl IntoView {
  let cells = FILTER_TYPE_META
    .iter()
    .enumerate()
    .map(|(index, meta)| {
      view! {
        <FltMatrixCell
          no=format_ordinal(index)
          kind=meta.kind
          tone=meta.tone
          short_en=meta.short_en
        />
      }
    })
    .collect_view();

  view! {
    <div class="md-flt-matrix">
      <div class="md-flt-matrix-head">
        <span>{move || t("knowledge.flt-matrix-title")}</span>
        <span class="md-mono">{move || t("knowledge.dcm-fig-tag")}</span>
      </div>
      <div
        class="md-flt-matrix-grid"
        role="list"
        aria-label=move || t("knowledge.flt-matrix-aria")
      >
        {cells}
      </div>
      <p class="md-flt-matrix-note">{move || t("knowledge.flt-matrix-note")}</p>
    </div>
  }
}
