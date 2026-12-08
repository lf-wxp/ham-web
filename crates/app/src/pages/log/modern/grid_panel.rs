//! 网格地图面板（设计板「网格地图 / GRID MAP」）：Maidenhead 网格的世界地图 +
//! 最多通联 square 读数。
//!
//! 地图本身由 [`GridMap`](super::super::grid_map::GridMap) 提供（波段 / 模式 / 灰线筛选、
//! 缩放平移、field / square 展开都在那里）；本面板只负责外壳与两条汇总读数。

use ham_web_core::log_stats::{StatsScope, most_worked_square};
use leptos::prelude::*;

use crate::components::common::EmptyState;
use crate::i18n::{t, tf};

use super::super::grid_map::GridMap;
use super::super::stats_scope_select::use_stats_scope;
use super::super::use_log_store;

#[component]
pub(super) fn ModernGridPanel() -> impl IntoView {
  let store = use_log_store();
  let scoped = store.derived.scoped;
  let scope = use_stats_scope();
  let book = store.station;

  // 本台网格：按口径里的台站算，口径是操作员时用当前台站。
  let my_grid = Signal::derive(move || {
    let parsed = StatsScope::from_key(&scope.get());
    book.with(|b| b.resolve(parsed.station.unwrap_or(0)).gridsquare.clone())
  });
  let grids = Memo::new(move |_| store.derived.overview.with(|s| s.grids.clone()));
  // 「未绘制」= 日志里没有对方网格的记录（它们进不了地图）。
  let undrawn = Memo::new(move |_| {
    scoped.with(|entries| {
      entries
        .iter()
        .filter(|e| e.gridsquare.trim().is_empty())
        .count()
    })
  });

  view! {
    <section class="md-panel md-panel-flush">
      <div class="md-section-title">
        <h2 class="min-w-0">{move || t("log.grid-panel")}</h2>
        <span class="md-card-meta md-label">
          {move || {
            tf(
              "log.grid-map-meta",
              &[&grids.with(Vec::len).to_string(), &undrawn.get().to_string()],
            )
          }}
        </span>
      </div>
      <div class="flex flex-col gap-3 p-3.5">
        {move || {
          if grids.with(Vec::is_empty) {
            return view! {
              <EmptyState
                plain=true
                title=Signal::derive(move || t("log.no-grids-yet-they"))
              />
            }
              .into_any();
          }
          let entries = scoped.get();
          let station_grid = my_grid.get();
          view! { <GridMap entries=entries station_grid=station_grid /> }
            .into_any()
        }}
        // 读数与操作提示都是对地图说的：没有网格时地图不画，空态已经说明了原因，
        // 这一行就不再重复（以前两处是同一句话）。
        <Show when=move || !grids.with(Vec::is_empty)>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="md-label">
              {move || {
                scoped
                  .with(|entries| most_worked_square(entries))
                  .map(|(square, n)| tf("log.most-worked-square", &[&square, &n.to_string()]))
              }}
            </span>
            <span class="md-label text-end">{move || t("log.grid-hint")}</span>
          </div>
        </Show>
      </div>
    </section>
  }
}
