//! DXCC 实体面板（设计板「DXCC 实体 / ENTITIES」）：实体名 + 通联条数的胶囊清单。
//!
//! 计数来自 `log_stats::overview.dxcc_counts`（与概览、奖状同一口径：只算识别得出的实体）；
//! 实体名按界面语言本地化，认不出英文名的（数据表里没有）保持原名。

use leptos::prelude::*;

use crate::i18n::{localized_name, t, tp};
use crate::ui::Badge;

use super::super::use_log_store;

#[component]
pub(super) fn ModernEntitiesPanel() -> impl IntoView {
  let store = use_log_store();
  let summary = store.derived.overview;

  view! {
    <section class="md-panel md-panel-flush">
      <div class="md-section-title">
        <h2 class="min-w-0">{move || t("log.entities-panel")}</h2>
        <span class="md-card-meta md-label">
          {move || {
            let n = summary.with(|s| s.dxcc_counts.len());
            tp("log.worked-count", n, &[&n.to_string()])
          }}
        </span>
      </div>
      <div class="flex flex-col gap-3 p-3.5">
        {move || {
          let rows = summary.with(|s| s.dxcc_counts.clone());
          if rows.is_empty() {
            return view! {
              <p class="md-muted md-sm">{move || t("log.no-recognized-entities-yet")}</p>
            }
              .into_any();
          }
          view! {
            <div class="flex flex-wrap gap-1.5">
              {rows
                .into_iter()
                .map(|(name, n)| {
                  let label = ham_web_core::dxcc::entity_by_name(&name)
                    .map_or_else(|| name.clone(), |e| localized_name(e.name, e.name_en));
                  view! {
                    <Badge class="font-mono">
                      {label} " " <span class="tabular-nums">{n}</span>
                    </Badge>
                  }
                })
                .collect_view()}
            </div>
          }
          .into_any()
        }}
        <p class="md-muted md-sm">{move || t("log.entities-note")}</p>
      </div>
    </section>
  }
}
