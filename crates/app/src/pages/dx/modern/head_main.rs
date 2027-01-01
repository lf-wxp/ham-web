//! 页头标题列下方：范围说明 + 三读数（听 / 发、UP 幅度、20m 窗口示例）。
//!
//! 三读数与右栏分裂台一一对应，先给结论、再看图；数值由 `crate::labels` 从
//! `ham_web_core::dx::{DX_CONCEPTS}` 原文解析，不写死频率。

use leptos::prelude::*;

use super::labels::head_facts;
use crate::i18n::t;

#[component]
pub(super) fn DxHeadMain() -> impl IntoView {
  view! {
    <div class="md-dx-head-main">
      <p class="md-dx-scope">{move || t("knowledge.dx-intro")}</p>
      <dl class="md-dx-facts">
        {move || {
          head_facts()
            .into_iter()
            .map(|fact| {
              let value_class = if fact.mono {
                "md-dx-fact-value md-mono"
              } else {
                "md-dx-fact-value"
              };
              view! {
                <div class="md-dx-fact">
                  <dt>{fact.label}</dt>
                  <dd>
                    <b class=value_class>{fact.value}</b>
                    {fact
                      .unit
                      .map(|unit| view! { <i class="md-dx-fact-unit">{unit}</i> })}
                  </dd>
                </div>
              }
            })
            .collect_view()
        }}
      </dl>
    </div>
  }
}
