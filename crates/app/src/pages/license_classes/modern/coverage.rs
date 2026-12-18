//! 页头右侧的 30MHz 覆盖尺：三行 A/B/C × 两段频率（以下 / 以上），
//! 只编码 30MHz 门槛；读屏由页头一行 `sr-only` 文字替代。

use ham_web_core::reference::LICENSE_CLASSES;
use leptos::prelude::*;

use super::threshold_text;
use crate::i18n::{t, tf};

#[component]
pub(super) fn CoverageRuler() -> impl IntoView {
  view! {
    <div class="md-lc-cover" aria-hidden="true">
      <div class="md-lc-cover-axis">
        <span>{move || t("knowledge.lc-cover-hf")}</span>
        <span>{move || threshold_text()}</span>
        <span>{move || t("knowledge.lc-cover-vhf")}</span>
      </div>
      {LICENSE_CLASSES
        .iter()
        .map(|row| {
          let below = row.class.hf_max_w().is_some();
          view! {
            <div class="md-lc-cover-row">
              <span class="md-lc-cover-letter md-mono">{row.class.label()}</span>
              <span class="md-lc-cover-seg" data-on=if below { "1" } else { "0" }></span>
              <span class="md-lc-cover-seg" data-on="1"></span>
            </div>
          }
        })
        .collect_view()}
      <div class="md-lc-cover-foot">
        {move || {
          let threshold = threshold_text();
          tf("knowledge.lc-cover-foot", &[&threshold])
        }}
      </div>
    </div>
  }
}
