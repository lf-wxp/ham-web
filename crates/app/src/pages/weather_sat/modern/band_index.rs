//! 页头两频段索引：`137 MHz APT / LRPT · 简易天线` 与 `1.7 GHz HRPT / HRIT · 定向天线`。
//!
//! 索引只做总览、不是导航；下方卫星架的两段标题才是语义来源，整块 `aria-hidden`。

use leptos::prelude::*;

use super::BAND_META;
use crate::i18n::t;

#[component]
pub(super) fn BandIndex() -> impl IntoView {
  view! {
    <div class="md-ws-index" aria-hidden="true">
      {BAND_META
        .iter()
        .map(|meta| {
          let title_key = meta.title_key;
          view! {
            <span class="md-ws-index-item">
              <span class="md-ws-index-tag md-mono">{meta.band.label()}</span>
              <span class="md-ws-index-name">{move || t(title_key)}</span>
            </span>
          }
        })
        .collect_view()}
    </div>
  }
}
