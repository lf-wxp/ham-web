//! 页头三形态索引：`01 ATV 运动 / 02 SSTV 静止 / 03 DATV 数字`，
//! 带 6px 圆点（ATV 橙、SSTV 中性、DATV 蓝）。
//!
//! 索引只做总览、不是导航；下方三张形态卡才是语义来源，整块 `aria-hidden`。

use ham_web_core::atv::ATV_CONCEPTS;
use leptos::prelude::*;

use super::{ATV_FORMS, ordinal};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AtvIndex() -> impl IntoView {
  view! {
    <div class="md-atv-index" aria-hidden="true">
      {ATV_FORMS
        .iter()
        .enumerate()
        .map(|(index, form)| {
          let term = ATV_CONCEPTS[index].0;
          view! {
            <div class="md-atv-index-item" data-kind=form.kind>
              <span class="md-atv-index-no md-mono">{ordinal(index)}</span>
              <span class="md-atv-index-name md-mono">{move || kt_tracked(term)}</span>
              <span class="md-atv-index-tag">{move || t(form.tag_key)}</span>
            </div>
          }
        })
        .collect_view()}
    </div>
  }
}
