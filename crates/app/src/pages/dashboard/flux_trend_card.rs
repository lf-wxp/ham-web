use leptos::prelude::*;
use leptos::task::spawn_local;
use serde::Deserialize;

use crate::data;
use crate::i18n::t;

/// `/api/solar/history` 的一天。
#[derive(Deserialize, Clone)]
struct Day {
  date: String,
  flux: f64,
}

/// `/api/solar/history` 响应。
#[derive(Deserialize)]
struct History {
  source: String,
  days: Vec<Day>,
}

/// 太阳通量近 30 天趋势（NOAA F10.7 日粒度）。
#[component]
pub(super) fn FluxTrendCard() -> impl IntoView {
  let days = RwSignal::new(Vec::<Day>::new());
  let source = RwSignal::new(String::new());
  let loading = RwSignal::new(true);

  let refresh = move || {
    spawn_local(async move {
      if let Ok(api) = data::fetch_external_json::<History>("/api/solar/history").await {
        let mut recent: Vec<Day> = api.days.into_iter().rev().take(30).collect();
        recent.reverse();
        days.set(recent);
        source.set(api.source);
      }
      loading.set(false);
    });
  };

  refresh();
  if let Ok(handle) = set_interval_with_handle(refresh, std::time::Duration::from_secs(600)) {
    on_cleanup(move || handle.clear());
  }

  view! {
    <section class=crate::kit::card_pad_class() aria-labelledby="flux-trend-heading">
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="flux-trend-heading" class=crate::kit::card_title_class()>
          {move || t("radio.solar-flux-trend-30d")}
        </h2>
        <span class="text-xs text-muted-foreground">
          {move || source.get()}
        </span>
      </div>
      {move || {
        if loading.get() {
          return view! {
            <crate::components::common::LoadingBlock
              label=Signal::derive(move || t("common.loading"))
            />
          }
          .into_any();
        }
        let list = days.get();
        if list.is_empty() {
          return view! {
            <p class="mt-3 text-sm text-muted-foreground">
              {move || t("radio.solar-history-empty")}
            </p>
          }
          .into_any();
        }
        let max = list.iter().map(|d| d.flux).fold(f64::MIN, f64::max).max(1.0);
        let first = list.first().map(|d| d.date.clone()).unwrap_or_default();
        let last = list.last().map(|d| d.date.clone()).unwrap_or_default();
        view! {
          <div class="mt-3 flex h-24 items-end gap-1" role="img"
            aria-label=move || t("radio.solar-flux-trend-30d")>
            {list
              .iter()
              .map(|d| {
                let h = (d.flux / max * 100.0).max(3.0);
                let title = format!("{} · {:.0} sfu", d.date, d.flux);
                view! {
                  <div
                    class="min-w-0 flex-1 bg-primary/70"
                    style=format!("height: {h:.1}%")
                    title=title
                  ></div>
                }
              })
              .collect_view()}
          </div>
          <div class="mt-1 flex justify-between text-xs text-muted-foreground tabular-nums">
            <span>{first}</span>
            <span>{last}</span>
          </div>
        }
        .into_any()
      }}
    </section>
  }
}
