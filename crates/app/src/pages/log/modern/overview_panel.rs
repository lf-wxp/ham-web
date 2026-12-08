//! 概览面板：统计口径 + 四张读数卡（设计板 `log.js` 的「概览 / OVERVIEW」）。
//!
//! 读数全部来自 `LogStore` 的派生缓存（按共享口径过滤后的日志）：
//! 总条数 / 不同呼号 / DXCC 实体来自 `log_stats::overview`，QSL 已确认走
//! `qsl_status::tally`（与 QSL 面板、列表徽标同一套状态机）。

use ham_web_core::log_stats::StatsScope;
use ham_web_core::qsl_status::tally;
use leptos::prelude::*;

use crate::i18n::{t, tf};
use crate::kit_modern::ModernStatCard;

use super::super::log_helpers::station_title;
use super::super::stats_scope_select::{StatsScopeSelect, use_stats_scope};
use super::super::use_log_store;

#[component]
pub(super) fn ModernLogOverview() -> impl IntoView {
  let store = use_log_store();
  let scope = use_stats_scope();
  let summary = store.derived.overview;
  let scoped = store.derived.scoped;

  // 「QSL 已确认」按**任一途径**确认统计（纸卡 / LoTW / eQSL / QRZ），
  // 不是只看纸卡 —— 与列表徽标、待回卡清单同口径。
  let confirmed = Memo::new(move |_| scoped.with(|entries| tally(entries).confirmed()));

  // 面板 meta：统计范围 · 口径名 · 条数（设计板 `panelHead` 的第二件）。
  let kicker = Signal::derive(move || {
    let parsed = StatsScope::from_key(&scope.get());
    let live = store
      .logbook
      .with(|lb| store.station.with(|b| parsed.live(&lb.entries, b)));
    let name = if let Some(id) = live.station {
      store.station.with(|b| station_title(b.resolve(id)))
    } else if !live.operator.trim().is_empty() {
      live.operator.clone()
    } else {
      t("log.all-stations")
    };
    let total = summary.with(|s| s.total);
    tf("log.overview-kicker", &[&name, &total.to_string()])
  });

  view! {
    <section class="md-panel md-panel-flush">
      <div class="md-section-title">
        <h2 class="min-w-0">{move || t("log.overview-panel")}</h2>
        <span class="md-card-meta md-label">{move || kicker.get()}</span>
      </div>
      <div class="flex flex-col gap-3 p-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <StatsScopeSelect scope=scope count=Signal::derive(move || scoped.with(Vec::len)) />
          <p class="md-muted md-sm min-w-0">{move || t("log.overview-note")}</p>
        </div>
        <div class="md-stat-grid">
          <ModernStatCard
            value=Signal::derive(move || Some(summary.with(|s| s.total)))
            label=Signal::derive(move || t("log.total-qsos"))
            kicker="QSO"
          />
          <ModernStatCard
            value=Signal::derive(move || Some(summary.with(|s| s.callsigns)))
            label=Signal::derive(move || t("log.unique-callsigns"))
            kicker="CALL"
          />
          <ModernStatCard
            value=Signal::derive(move || Some(summary.with(|s| s.dxcc.len())))
            label=Signal::derive(move || t("log.dxcc-entities"))
            kicker="DXCC"
          />
          <ModernStatCard
            value=Signal::derive(move || Some(confirmed.get()))
            label=Signal::derive(move || t("log.qsl-confirmed"))
            kicker="QSL"
          />
        </div>
      </div>
    </section>
  }
}
