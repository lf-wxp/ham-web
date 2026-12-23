//! NOAA OVATION 极光代理：缓存完整网格，只把摘要和可选的本台取样发给调用方。
//!
//! 上游 JSON 约 900 KB，禁止原样下发。

use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use anyhow::{Context, bail};
use axum::extract::Query;
use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use serde::{Deserialize, Serialize};

use crate::cache::Inflight;

const URL: &str = "https://services.swpc.noaa.gov/json/ovation_aurora_latest.json";
const CACHE_TTL: Duration = Duration::from_secs(300);
const MAX_BODY: u64 = 4 << 20;

#[derive(Deserialize)]
pub struct OvationQuery {
  lat: Option<f64>,
  lon: Option<f64>,
}

#[derive(Deserialize)]
struct Raw {
  #[serde(rename = "Observation Time")]
  observation_time: String,
  #[serde(rename = "Forecast Time")]
  forecast_time: String,
  coordinates: Vec<[f64; 3]>,
}

#[derive(Clone)]
struct Grid {
  observation_time: String,
  forecast_time: String,
  max_aurora: f64,
  max_north: f64,
  max_south: f64,
  points: Vec<[f64; 3]>,
}

#[derive(Serialize)]
struct Sample {
  lat: f64,
  lon: f64,
  grid_lat: f64,
  grid_lon: f64,
  aurora: f64,
}

#[derive(Serialize)]
struct OvationPayload {
  source: &'static str,
  observation_time: String,
  forecast_time: String,
  max_aurora: f64,
  max_north: f64,
  max_south: f64,
  sample: Option<Sample>,
}

fn parse(body: &str) -> anyhow::Result<Grid> {
  let raw: Raw = serde_json::from_str(body).context("parse OVATION failed")?;
  if raw.coordinates.is_empty() {
    bail!("OVATION has no coordinates");
  }
  let mut max_aurora = 0.0_f64;
  let mut max_north = 0.0_f64;
  let mut max_south = 0.0_f64;
  for p in &raw.coordinates {
    max_aurora = max_aurora.max(p[2]);
    if p[1] >= 0.0 {
      max_north = max_north.max(p[2]);
    } else {
      max_south = max_south.max(p[2]);
    }
  }
  Ok(Grid {
    observation_time: raw.observation_time,
    forecast_time: raw.forecast_time,
    max_aurora,
    max_north,
    max_south,
    points: raw.coordinates,
  })
}

fn lon_delta(a: f64, b: f64) -> f64 {
  let mut d = (a - b).abs() % 360.0;
  if d > 180.0 {
    d = 360.0 - d;
  }
  d
}

fn nearest(grid: &Grid, lat: f64, lon: f64) -> Option<Sample> {
  let lon_0360 = if lon < 0.0 { lon + 360.0 } else { lon };
  let best = grid.points.iter().min_by(|a, b| {
    let da = (a[1] - lat).hypot(lon_delta(a[0], lon_0360));
    let db = (b[1] - lat).hypot(lon_delta(b[0], lon_0360));
    da.partial_cmp(&db).unwrap_or(std::cmp::Ordering::Equal)
  })?;
  Some(Sample {
    lat,
    lon,
    grid_lat: best[1],
    grid_lon: best[0],
    aurora: best[2],
  })
}

fn payload(grid: &Grid, lat: Option<f64>, lon: Option<f64>) -> OvationPayload {
  OvationPayload {
    source: "NOAA SWPC OVATION",
    observation_time: grid.observation_time.clone(),
    forecast_time: grid.forecast_time.clone(),
    max_aurora: grid.max_aurora,
    max_north: grid.max_north,
    max_south: grid.max_south,
    sample: match (lat, lon) {
      (Some(lat), Some(lon)) => nearest(grid, lat, lon),
      _ => None,
    },
  }
}

fn fetch_grid() -> anyhow::Result<Grid> {
  parse(&crate::util::get_text(URL, MAX_BODY, None)?)
}

#[derive(Default)]
pub struct Cache {
  inner: Mutex<Option<(Instant, Grid)>>,
  inflight: Inflight,
}

/// `GET /api/ovation` 处理器。
pub async fn handler(Query(q): Query<OvationQuery>, cache: Arc<Cache>) -> Response {
  if let (Some(lat), Some(lon)) = (q.lat, q.lon)
    && (!(-90.0..=90.0).contains(&lat) || !(-180.0..=180.0).contains(&lon))
  {
    return (StatusCode::BAD_REQUEST, "invalid lat/lon").into_response();
  }

  loop {
    if let Ok(g) = cache.inner.lock()
      && let Some((t, grid)) = g.as_ref()
      && t.elapsed() < CACHE_TTL
    {
      return json_payload(&payload(grid, q.lat, q.lon));
    }

    if let Some(_guard) = cache.inflight.acquire() {
      let fetched = tokio::task::spawn_blocking(fetch_grid).await;
      return match fetched {
        Ok(Ok(grid)) => {
          let body = payload(&grid, q.lat, q.lon);
          if let Ok(mut g) = cache.inner.lock() {
            *g = Some((Instant::now(), grid));
          }
          json_payload(&body)
        }
        Ok(Err(e)) => {
          tracing::error!("fetch OVATION failed: {e:#}");
          stale_or_unavailable(&cache, q.lat, q.lon)
        }
        Err(e) => {
          tracing::error!("spawn_blocking failed: {e:#}");
          stale_or_unavailable(&cache, q.lat, q.lon)
        }
      };
    }
    cache.inflight.wait().await;
  }
}

fn stale_or_unavailable(cache: &Cache, lat: Option<f64>, lon: Option<f64>) -> Response {
  if let Ok(g) = cache.inner.lock()
    && let Some((_, grid)) = g.as_ref()
  {
    let mut res = json_payload(&payload(grid, lat, lon));
    crate::cache::mark_stale(&mut res);
    return res;
  }
  (StatusCode::SERVICE_UNAVAILABLE, "OVATION unavailable").into_response()
}

fn json_payload(p: &OvationPayload) -> Response {
  match serde_json::to_string(p) {
    Ok(j) => crate::cache::json_ok(j),
    Err(_) => (StatusCode::INTERNAL_SERVER_ERROR, "serialize failed").into_response(),
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn parses_and_samples_nearest_point() {
    let body = r#"{
      "Observation Time":"2026-12-23T06:33:00Z",
      "Forecast Time":"2026-12-23T07:55:00Z",
      "coordinates":[[0,-90,1],[116,40,7],[10,20,3]]
    }"#;
    let g = parse(body).unwrap();
    assert_eq!(g.max_aurora, 7.0);
    assert_eq!(g.max_north, 7.0);
    assert_eq!(g.max_south, 1.0);
    let s = nearest(&g, 39.9, 116.4).unwrap();
    assert_eq!(s.aurora, 7.0);
  }
}
