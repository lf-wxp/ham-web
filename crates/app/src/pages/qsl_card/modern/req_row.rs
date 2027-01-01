//! 必备信息一行：编号框 + 名称 / 英文微标签 + 说明 + 位置标签（TOP / MID-L / MID-R / BOTTOM）。
//!
//! 行与卡面四区共用 `QSL_ZONE_META` 的顺序与定位键（`data-zone`），指针悬停时由 CSS
//! `:has()` 给卡面对应区描边；行本身不是控件，不写选中态。

use ham_web_core::qsl_card::{QSL_REQUIRED, QSL_ZONE_META, qsl_zone_no};
use leptos::prelude::*;

use crate::data::kt_tracked;

#[component]
pub(super) fn QslcReqRow(index: usize) -> impl IntoView {
  let (term, desc) = QSL_REQUIRED[index];
  let meta = QSL_ZONE_META[index];
  view! {
    <div class="md-qslc-req" data-zone=meta.key>
      <span class="md-qslc-req-no md-mono" aria-hidden="true">{qsl_zone_no(index)}</span>
      <div class="md-qslc-req-main">
        <div class="md-qslc-req-head">
          <h3>{move || kt_tracked(term)}</h3>
          <span class="md-qslc-req-en md-mono" aria-hidden="true">{meta.en}</span>
        </div>
        <p>{move || kt_tracked(desc)}</p>
      </div>
      <span class="md-qslc-req-where md-mono" aria-hidden="true">{meta.place}</span>
    </div>
  }
}
