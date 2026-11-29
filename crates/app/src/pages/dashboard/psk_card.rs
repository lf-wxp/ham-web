use ham_web_core::logbook::StationInfo;
use ham_web_core::spot_coverage::{self, SECTORS, Spot};
use leptos::prelude::*;
use leptos::task::spawn_local;
use serde::Deserialize;

use crate::data;
use crate::i18n::t;
use crate::util::{encode_uri_component, storage};

#[derive(Deserialize, Clone)]
struct Report {
  snr: i32,
  band: String,
  receiver_locator: String,
  flow_start_seconds: i64,
}

#[derive(Deserialize)]
struct Payload {
  reports: Vec<Report>,
}

/// 仪表盘的 PSKR 扇区覆盖摘要：有报告的 8 扇区占比。
#[component]
pub(super) fn PskrCard() -> impl IntoView {
  let station = storage::get_json::<StationInfo>("station-info").unwrap_or_default();
  let callsign = station.callsign.trim().to_uppercase();
  let home = station.gridsquare;
  let home_empty = home.is_empty();
  let covered = RwSignal::new(None::<usize>);
  let mean_snr = RwSignal::new(None::<f64>);
  let total = RwSignal::new(0usize);

  if !callsign.is_empty() && !home.is_empty() {
    let url = format!(
      "/api/psk-reporter?callsign={}",
      encode_uri_component(&callsign)
    );
    let home_for_query = home.clone();
    spawn_local(async move {
      if let Ok(api) = data::fetch_external_json::<Payload>(&url).await {
        let spots: Vec<Spot> = api
          .reports
          .iter()
          .map(|r| Spot {
            locator: r.receiver_locator.clone(),
            band: r.band.clone(),
            snr: f64::from(r.snr),
            #[allow(clippy::cast_possible_truncation, clippy::cast_sign_loss)]
            hour_utc: Some((r.flow_start_seconds.rem_euclid(86_400) / 3_600) as u8),
          })
          .collect();
        if let Some(c) = spot_coverage::aggregate(&home_for_query, &spots) {
          covered.set(Some(c.sectors.iter().filter(|s| s.count > 0).count()));
          total.set(c.total);
          if !spots.is_empty() {
            mean_snr.set(Some(
              spots.iter().map(|s| s.snr).sum::<f64>() / spots.len() as f64,
            ));
          }
        }
      }
    });
  }

  view! {
    <a href="/psk-reporter" class=crate::kit::card_class_with("block p-4 transition-colors hover:bg-accent/40")>
      <div class="flex items-baseline justify-between gap-2">
        <div class="text-sm">{move || t("radio.pskr-coverage")}</div>
        <span class="text-xs text-muted-foreground">{callsign.clone()}</span>
      </div>
      {if callsign.is_empty() {
        view! {
          <p class="mt-2 text-sm text-muted-foreground">
            {move || t("radio.pskr-needs-callsign")}
          </p>
        }
        .into_any()
      } else if home_empty {
        view! {
          <p class="mt-2 text-sm text-muted-foreground">
            {move || t("coverage.home-missing")}
          </p>
        }
        .into_any()
      } else {
        view! {
          <div class="mt-2 flex items-baseline gap-3">
            <span class="text-2xl tabular-nums">
              {move || covered.get().map_or_else(|| "—".to_owned(), |n| format!("{n} / {}", SECTORS))}
            </span>
            <span class="text-sm tabular-nums text-muted-foreground">
              {move || covered.get().map_or_else(String::new, |n| format!("{}%", n * 100 / SECTORS))}
            </span>
          </div>
          <div class="mt-1 flex gap-3 text-xs text-muted-foreground tabular-nums">
            <span>
              {move || mean_snr.get().map_or_else(|| "—".to_owned(), |v| format!("{v:.1} dB"))}
            </span>
            <span>{move || total.get()}</span>
          </div>
        }
        .into_any()
      }}
    </a>
  }
}
