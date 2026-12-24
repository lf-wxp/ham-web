//! 01 正册图例条：卫星图标 + 原文说明；使用状态 + 四档计数（由 `usage_counts` 派生）。

use ham_web_core::bands::{Usage, usage_counts};
use leptos::prelude::*;

use super::usage_badge::UsageBadge;
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon};

#[component]
pub(super) fn LegendBar() -> impl IntoView {
  let counts = usage_counts();
  let items = Usage::ALL
    .into_iter()
    .enumerate()
    .map(|(index, usage)| {
      let count = counts[index].to_string();
      view! {
        <span class="md-bd-legend-item">
          <UsageBadge usage=usage />
          <b class="md-mono">{count}</b>
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-bd-legend">
      <span class="md-bd-legend-sat">
        <ModernIcon kind=MIcon::Satellite />
        {move || t("radio.means-the-band-is")}
      </span>
      <span class="md-bd-legend-usage">
        <i>{move || t("knowledge.usage-status")}</i>
        {items}
      </span>
    </div>
  }
}
