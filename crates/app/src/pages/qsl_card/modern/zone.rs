//! 卡面一个区：编号圆点 + 区名（`kt_tracked`）+ 英文微标签 + 填写位摘词。
//!
//! 编号、英文微标签与填写位都来自 `QSL_ZONE_META`（与 `QSL_REQUIRED` 同序）；
//! 签名区不一样：它只画一条签名线与「签名确认」注，不再铺填写格。

use ham_web_core::qsl_card::{QSL_REQUIRED, QSL_ZONE_META, qsl_zone_no};
use leptos::prelude::*;

use super::labels::field_text;
use crate::data::kt_tracked;

#[component]
pub(super) fn QslcZone(index: usize) -> impl IntoView {
  let meta = QSL_ZONE_META[index];
  let term = QSL_REQUIRED[index].0;
  let zone = meta.key;
  let body = if zone == "sign" {
    let field = meta.fields.first().copied().unwrap_or_default();
    view! {
      <span class="md-qslc-sign-line" aria-hidden="true"></span>
      <span class="md-qslc-sign-note">{move || field_text(field)}</span>
    }
    .into_any()
  } else {
    let cells = meta
      .fields
      .iter()
      .map(|&field| view! { <span class="md-qslc-cell">{move || field_text(field)}</span> })
      .collect_view();
    view! { <span class="md-qslc-cells">{cells}</span> }.into_any()
  };

  view! {
    <div class="md-qslc-zone" data-zone=zone>
      <span class="md-qslc-zone-no md-mono" aria-hidden="true">{qsl_zone_no(index)}</span>
      <div class="md-qslc-zone-head">
        <span class="md-qslc-zone-name">{move || kt_tracked(term)}</span>
        <span class="md-qslc-zone-en md-mono" aria-hidden="true">{meta.en}</span>
      </div>
      <div class="md-qslc-zone-body">{body}</div>
    </div>
  }
}
