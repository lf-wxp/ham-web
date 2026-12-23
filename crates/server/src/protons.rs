//! GOES 积分质子通量代理：近 6 小时序列与最新值，按能量档分组。

use std::collections::BTreeMap;
use std::sync::Arc;
use std::time::Duration;

use anyhow::{Context, bail};
use axum::response::Response;
use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

use crate::cache::JsonCache;

const URL: &str = "https://services.swpc.noaa.gov/json/goes/primary/integral-protons-6-hour.json";
const CACHE_TTL: Duration = Duration::from_secs(300);
const MAX_BODY: u64 = 1 << 20;

#[derive(Deserialize)]
struct RawPoint {
  time_tag: String,
  flux: f64,
  energy: String,
}

#[derive(Serialize)]
struct Point {
  #[serde(skip)]
  at: DateTime<Utc>,
  time: String,
  flux: f64,
}

#[derive(Serialize)]
struct Channel {
  energy: String,
  latest: Option<f64>,
  series: Vec<Point>,
}

#[derive(Serialize)]
struct ProtonsPayload {
  source: &'static str,
  updated: Option<String>,
  channels: Vec<Channel>,
}

fn parse(body: &str) -> anyhow::Result<ProtonsPayload> {
  let raw: Vec<RawPoint> = serde_json::from_str(body).context("parse GOES protons failed")?;
  let mut grouped: BTreeMap<String, Vec<Point>> = BTreeMap::new();
  for p in raw {
    let Ok(at) = p.time_tag.parse() else {
      continue;
    };
    grouped.entry(p.energy).or_default().push(Point {
      at,
      time: p.time_tag,
      flux: p.flux,
    });
  }
  if grouped.is_empty() {
    bail!("GOES protons has no usable rows");
  }
  let channels: Vec<_> = grouped
    .into_iter()
    .map(|(energy, mut series)| {
      series.sort_by_key(|p| p.at);
      Channel {
        latest: series.last().map(|p| p.flux),
        energy,
        series,
      }
    })
    .collect();
  let updated = channels
    .iter()
    .filter_map(|c| c.series.last())
    .max_by_key(|p| p.at)
    .map(|p| p.time.clone());
  Ok(ProtonsPayload {
    source: "NOAA SWPC GOES",
    updated,
    channels,
  })
}

fn fetch_and_parse() -> anyhow::Result<ProtonsPayload> {
  parse(&crate::util::get_text(URL, MAX_BODY, None)?)
}

pub type Cache = JsonCache;

/// `GET /api/protons` 处理器。
pub async fn handler(cache: Arc<Cache>) -> Response {
  cache
    .get(CACHE_TTL, fetch_and_parse, "proton flux unavailable")
    .await
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn groups_energy_channels() {
    let body = r#"[
      {"time_tag":"2026-12-23T00:45:00Z","satellite":18,"flux":7.3,"energy":">=1 MeV"},
      {"time_tag":"2026-12-23T00:40:00Z","satellite":18,"flux":0.26,"energy":">=10 MeV"},
      {"time_tag":"2026-12-23T01:40:00+01:00","satellite":18,"flux":8.6,"energy":">=1 MeV"},
      {"time_tag":"invalid","satellite":18,"flux":42.0,"energy":">=1 MeV"}
    ]"#;
    let p = parse(body).unwrap();
    assert_eq!(p.channels.len(), 2);
    let mev1 = p.channels.iter().find(|c| c.energy == ">=1 MeV").unwrap();
    assert_eq!(mev1.series.len(), 2);
    assert_eq!(mev1.series[0].flux, 8.6);
    assert_eq!(mev1.latest, Some(7.3));
    assert_eq!(p.updated.as_deref(), Some("2026-12-23T00:45:00Z"));
  }
}
