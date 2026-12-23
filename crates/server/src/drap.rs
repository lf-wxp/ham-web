//! NOAA D-RAP 数值网格代理：解析最高受影响频率，并可按本台坐标取最近格点。
//!
//! 完整网格只保存在服务端；响应仅含产品摘要、全球最大值和可选的本台采样。

use std::sync::Arc;
use std::time::Duration;

use anyhow::{Context, bail};
use axum::extract::Query;
use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use serde::{Deserialize, Serialize};

use crate::cache::Inflight;

const URL: &str = "https://services.swpc.noaa.gov/text/drap_global_frequencies.txt";
const CACHE_TTL: Duration = Duration::from_secs(180);
const MAX_BODY: u64 = 1 << 20;

#[derive(Deserialize)]
pub struct DrapQuery {
  lat: Option<f64>,
  lon: Option<f64>,
}

struct Grid {
  valid_at: Option<String>,
  xray_message: Option<String>,
  proton_message: Option<String>,
  recovery: Option<String>,
  lons: Vec<f64>,
  rows: Vec<(f64, Vec<Option<f64>>)>,
  max_mhz: f64,
}

#[derive(Serialize)]
struct Sample {
  lat: f64,
  lon: f64,
  grid_lat: f64,
  grid_lon: f64,
  haf_mhz: f64,
}

#[derive(Serialize)]
struct DrapPayload {
  source: &'static str,
  valid_at: Option<String>,
  xray_message: Option<String>,
  proton_message: Option<String>,
  recovery: Option<String>,
  max_mhz: f64,
  #[serde(skip_serializing_if = "Option::is_none")]
  sample: Option<Sample>,
}

fn header_value(line: &str, key: &str) -> Option<String> {
  line
    .split_once(key)
    .map(|(_, rest)| rest.trim().trim_start_matches(':').trim().to_owned())
    .filter(|s| !s.is_empty())
}

fn parse_grid(body: &str) -> anyhow::Result<Grid> {
  let mut valid_at = None;
  let mut xray_message = None;
  let mut proton_message = None;
  let mut recovery = None;
  let mut lons = Vec::new();
  let mut rows = Vec::new();

  for line in body.lines() {
    let trimmed = line.trim();
    if trimmed.contains("Product Valid At") {
      valid_at = header_value(trimmed, "Product Valid At");
    } else if trimmed.contains("X-RAY Message") {
      xray_message = header_value(trimmed, "X-RAY Message");
    } else if trimmed.contains("Proton Message") {
      proton_message = header_value(trimmed, "Proton Message");
    } else if trimmed.contains("Estimated Recovery Time") {
      recovery = header_value(trimmed, "Estimated Recovery Time");
    } else if lons.is_empty()
      && trimmed.starts_with('-')
      && trimmed.contains("-178")
      && !trimmed.contains('|')
    {
      lons = trimmed
        .split_whitespace()
        .map(str::parse::<f64>)
        .collect::<Result<_, _>>()
        .context("invalid D-RAP longitude")?;
      if lons.iter().any(|lon| !(-180.0..=180.0).contains(lon)) {
        bail!("invalid D-RAP longitude");
      }
    } else if !lons.is_empty()
      && let Some((lat_s, rest)) = trimmed.split_once('|')
      && let Ok(lat) = lat_s.trim().parse::<f64>()
      && (-90.0..=90.0).contains(&lat)
    {
      // 缺测值必须占住原列；列数不符时无法判定缺哪一列，整行不用。
      let vals: Vec<_> = rest
        .split_whitespace()
        .map(|s| s.parse::<f64>().ok().filter(|v| v.is_finite() && *v >= 0.0))
        .collect();
      if vals.len() == lons.len() {
        rows.push((lat, vals));
      }
    }
  }

  let max_mhz = rows
    .iter()
    .flat_map(|(_, vals)| vals.iter().flatten().copied())
    .reduce(f64::max)
    .context("D-RAP grid has no usable cells")?;
  Ok(Grid {
    valid_at,
    xray_message,
    proton_message,
    recovery,
    lons,
    rows,
    max_mhz,
  })
}

fn nearest(grid: &Grid, lat: f64, lon: f64) -> Option<Sample> {
  let (grid_lat, row) = grid.rows.iter().min_by(|a, b| {
    (a.0 - lat)
      .abs()
      .partial_cmp(&(b.0 - lat).abs())
      .unwrap_or(std::cmp::Ordering::Equal)
  })?;
  let (idx, grid_lon) = grid.lons.iter().enumerate().min_by(|(_, a), (_, b)| {
    lon_delta(**a, lon)
      .partial_cmp(&lon_delta(**b, lon))
      .unwrap_or(std::cmp::Ordering::Equal)
  })?;
  let haf = row.get(idx).copied().flatten()?;
  Some(Sample {
    lat,
    lon,
    grid_lat: *grid_lat,
    grid_lon: *grid_lon,
    haf_mhz: haf,
  })
}

fn lon_delta(a: f64, b: f64) -> f64 {
  let mut d = (a - b).abs() % 360.0;
  if d > 180.0 {
    d = 360.0 - d;
  }
  d
}

fn payload(grid: &Grid, lat: Option<f64>, lon: Option<f64>) -> DrapPayload {
  let sample = match (lat, lon) {
    (Some(lat), Some(lon)) => nearest(grid, lat, lon),
    _ => None,
  };
  DrapPayload {
    source: "NOAA SWPC D-RAP",
    valid_at: grid.valid_at.clone(),
    xray_message: grid.xray_message.clone(),
    proton_message: grid.proton_message.clone(),
    recovery: grid.recovery.clone(),
    max_mhz: grid.max_mhz,
    sample,
  }
}

fn fetch_grid() -> anyhow::Result<Grid> {
  parse_grid(&crate::util::get_text(URL, MAX_BODY, None).context("fetch D-RAP failed")?)
}

/// 缓存解析后的网格；带坐标的请求在内存里取样，不再回源。
#[derive(Default)]
pub struct Cache {
  inflight: Inflight,
  grid: std::sync::Mutex<Option<(std::time::Instant, Grid)>>,
}

/// `GET /api/drap` 处理器。
pub async fn handler(Query(q): Query<DrapQuery>, cache: Arc<Cache>) -> Response {
  match (q.lat, q.lon) {
    (None, None) => {}
    (Some(-90.0..=90.0), Some(-180.0..=180.0)) => {}
    _ => return (StatusCode::BAD_REQUEST, "invalid lat/lon").into_response(),
  }

  loop {
    if let Ok(g) = cache.grid.lock()
      && let Some((t, grid)) = g.as_ref()
      && t.elapsed() < CACHE_TTL
    {
      return json_payload(&payload(grid, q.lat, q.lon));
    }

    if let Some(_guard) = cache.inflight.acquire() {
      return match tokio::task::spawn_blocking(fetch_grid).await {
        Ok(Ok(grid)) => {
          let body = payload(&grid, q.lat, q.lon);
          if let Ok(mut g) = cache.grid.lock() {
            *g = Some((std::time::Instant::now(), grid));
          }
          json_payload(&body)
        }
        Ok(Err(e)) => {
          tracing::error!("fetch D-RAP failed: {e:#}");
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
  if let Ok(g) = cache.grid.lock()
    && let Some((_, grid)) = g.as_ref()
  {
    let mut res = json_payload(&payload(grid, lat, lon));
    crate::cache::mark_stale(&mut res);
    return res;
  }
  (StatusCode::SERVICE_UNAVAILABLE, "D-RAP unavailable").into_response()
}

fn json_payload(p: &DrapPayload) -> Response {
  match serde_json::to_string(p) {
    Ok(j) => crate::cache::json_ok(j),
    Err(_) => (StatusCode::INTERNAL_SERVER_ERROR, "serialize failed").into_response(),
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  const SAMPLE: &str = "\
# Product Valid At : 2026-12-23 06:36 UTC
# Estimated Recovery Time : No Estimate
#  X-RAY Message : Normal X-ray Background
#  Proton Message : Normal Proton Background
      -178 -174
----------------------------------------------------------------
  89 |  0.0  1.5
  39 |  2.0  8.5
";

  #[test]
  fn parses_grid_and_nearest_sample() {
    let g = parse_grid(SAMPLE).unwrap();
    assert_eq!(g.lons, vec![-178.0, -174.0]);
    assert_eq!(g.rows.len(), 2);
    let s = nearest(&g, 40.0, -175.0).unwrap();
    assert_eq!(s.grid_lat, 39.0);
    assert_eq!(s.grid_lon, -174.0);
    assert_eq!(s.haf_mhz, 8.5);
    let p = payload(&g, Some(40.0), Some(-175.0));
    assert_eq!(p.max_mhz, 8.5);
    assert_eq!(p.sample.unwrap().haf_mhz, 8.5);
  }

  #[test]
  fn missing_cells_keep_their_columns_and_do_not_affect_maximum() {
    let g = parse_grid("-178 -174 -170\n39 | 1.0 NA 8.5\n40 | 999 0\n41 | NaN inf -1").unwrap();
    assert_eq!(g.max_mhz, 8.5);
    assert!(nearest(&g, 39.0, -174.0).is_none());
    assert_eq!(nearest(&g, 39.0, -170.0).unwrap().haf_mhz, 8.5);
    assert!(parse_grid("-178 NA -170\n39 | 1.0 2.0 3.0").is_err());
    assert!(parse_grid("-178 -174\n39 | NaN -1").is_err());
  }

  #[test]
  fn sends_summary_and_optional_sample_but_never_the_grid() {
    let g = parse_grid(SAMPLE).unwrap();
    let summary = serde_json::to_value(payload(&g, None, None)).unwrap();
    assert_eq!(summary["valid_at"], "2026-12-23 06:36 UTC");
    assert_eq!(summary["max_mhz"], 8.5);
    assert!(summary.get("sample").is_none());
    let mut local = serde_json::to_value(payload(&g, Some(89.0), Some(179.0))).unwrap();
    let sample = local.as_object_mut().unwrap().remove("sample").unwrap();
    assert_eq!(sample["grid_lon"], -178.0);
    assert_eq!(sample["haf_mhz"], 0.0);
    assert_eq!(local, summary);
    for key in ["lons", "lats", "haf_mhz"] {
      assert!(summary.get(key).is_none(), "{key}");
    }
  }
}
