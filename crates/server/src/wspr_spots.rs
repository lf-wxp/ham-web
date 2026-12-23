//! WSPR 实时 spots 代理：经 wspr.live 只读查询，必须按时间窗和波段收窄。

use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use anyhow::{Context, bail};
use axum::extract::Query;
use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use serde::{Deserialize, Serialize};

use crate::cache::Inflight;

const CACHE_TTL: Duration = Duration::from_secs(120);
const MAX_BODY: u64 = 2 << 20;
const MAX_ENTRIES: usize = 500;
const MAX_ROWS: usize = 100;
const USER_AGENT: &str = "ham-exam-web (https://ham.onlyxp.me)";

#[derive(Deserialize)]
pub struct WsprQuery {
  callsign: Option<String>,
  grid: Option<String>,
  band: Option<i32>,
  minutes: Option<u32>,
}

#[derive(Deserialize)]
struct Raw {
  data: Vec<RawRow>,
}

#[derive(Deserialize)]
struct RawRow {
  time: String,
  tx_sign: String,
  rx_sign: String,
  tx_loc: String,
  rx_loc: String,
  snr: i32,
  power: i32,
  frequency: u64,
  band: i32,
}

#[derive(Serialize, Clone)]
struct Spot {
  time: String,
  tx: String,
  rx: String,
  tx_grid: String,
  rx_grid: String,
  snr: i32,
  power_dbm: i32,
  freq_hz: u64,
  band: i32,
}

#[derive(Serialize, Clone)]
struct Payload {
  source: &'static str,
  spots: Vec<Spot>,
}

fn sql_literal(s: &str) -> anyhow::Result<String> {
  if !crate::util::is_safe_token(s, &['/']) {
    bail!("unsafe token");
  }
  Ok(s.replace('\'', ""))
}

fn build_query(q: &WsprQuery) -> anyhow::Result<(String, String)> {
  let band = q.band.context("band required")?;
  if !matches!(
    band,
    2200 | 630 | 160 | 80 | 60 | 40 | 30 | 20 | 17 | 15 | 12 | 10 | 6 | 4 | 2
  ) {
    bail!("unsupported band");
  }
  let minutes = q.minutes.unwrap_or(30).clamp(5, 120);
  let mut filters = vec![
    format!("time > now() - INTERVAL {minutes} MINUTE"),
    format!("band = {band}"),
  ];
  let mut key = format!("m{minutes}:b{band}");
  if let Some(call) = q
    .callsign
    .as_deref()
    .map(str::trim)
    .filter(|s| !s.is_empty())
  {
    let call = call.to_uppercase();
    let lit = sql_literal(&call)?;
    filters.push(format!("(tx_sign = '{lit}' OR rx_sign = '{lit}')"));
    key.push_str(&format!(":c{call}"));
  }
  if let Some(grid) = q.grid.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
    let grid = grid.to_ascii_uppercase();
    if ham_web_core::grid::lat_lon_from_grid(&grid).is_none() {
      bail!("invalid grid");
    }
    // Maidenhead 的子网格常写成小写（如 JN48fw），ClickHouse 的 startsWith 区分大小写。
    filters.push(format!(
      "(startsWith(upper(tx_loc), '{grid}') OR startsWith(upper(rx_loc), '{grid}'))"
    ));
    key.push_str(&format!(":g{grid}"));
  }
  if q.callsign.as_deref().unwrap_or("").trim().is_empty()
    && q.grid.as_deref().unwrap_or("").trim().is_empty()
  {
    bail!("callsign or grid required");
  }
  let sql = format!(
    "SELECT time,tx_sign,rx_sign,tx_loc,rx_loc,snr,power,frequency,band FROM wspr.rx WHERE {} ORDER BY time DESC LIMIT {MAX_ROWS} FORMAT JSON",
    filters.join(" AND ")
  );
  Ok((key, sql))
}

fn parse(body: &str) -> anyhow::Result<Payload> {
  let raw: Raw = serde_json::from_str(body).context("parse WSPR spots failed")?;
  Ok(Payload {
    source: "WSPR Live",
    spots: raw
      .data
      .into_iter()
      .map(|r| Spot {
        time: r.time,
        tx: r.tx_sign,
        rx: r.rx_sign,
        tx_grid: r.tx_loc.to_ascii_uppercase(),
        rx_grid: r.rx_loc.to_ascii_uppercase(),
        snr: r.snr,
        power_dbm: r.power,
        freq_hz: r.frequency,
        band: r.band,
      })
      .collect(),
  })
}

fn fetch(sql: &str) -> anyhow::Result<Payload> {
  let url = format!(
    "https://db1.wspr.live/?query={}",
    crate::util::urlencode_query(sql)
  );
  parse(&crate::util::get_text(&url, MAX_BODY, Some(USER_AGENT))?)
}

#[derive(Default)]
pub struct Cache {
  inner: Mutex<HashMap<String, (Instant, Payload)>>,
  inflight: Inflight,
}

/// `GET /api/wspr-spots` 处理器。
pub async fn handler(Query(q): Query<WsprQuery>, cache: Arc<Cache>) -> Response {
  let (key, sql) = match build_query(&q) {
    Ok(v) => v,
    Err(_) => return (StatusCode::BAD_REQUEST, "invalid wspr query").into_response(),
  };

  loop {
    if let Some((t, p)) = cache.inner.lock().ok().and_then(|g| g.get(&key).cloned())
      && t.elapsed() < CACHE_TTL
    {
      return json_payload(&p);
    }
    if let Some(_guard) = cache.inflight.acquire() {
      let fetched = tokio::task::spawn_blocking(move || fetch(&sql)).await;
      return match fetched {
        Ok(Ok(p)) => {
          if let Ok(mut g) = cache.inner.lock() {
            crate::cache::evict_oldest(&mut *g, MAX_ENTRIES);
            g.insert(key, (Instant::now(), p.clone()));
          }
          json_payload(&p)
        }
        Ok(Err(e)) => {
          tracing::error!("fetch WSPR spots failed: {e:#}");
          (StatusCode::SERVICE_UNAVAILABLE, "WSPR spots unavailable").into_response()
        }
        Err(e) => {
          tracing::error!("spawn_blocking failed: {e:#}");
          (StatusCode::SERVICE_UNAVAILABLE, "WSPR spots unavailable").into_response()
        }
      };
    }
    cache.inflight.wait().await;
  }
}

fn json_payload(p: &Payload) -> Response {
  match serde_json::to_string(p) {
    Ok(j) => crate::cache::json_ok(j),
    Err(_) => (StatusCode::INTERNAL_SERVER_ERROR, "serialize failed").into_response(),
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn requires_callsign_or_grid() {
    let q = WsprQuery {
      callsign: None,
      grid: None,
      band: Some(20),
      minutes: None,
    };
    assert!(build_query(&q).is_err());
  }

  #[test]
  fn requires_a_supported_band_even_with_a_callsign() {
    for band in [None, Some(0), Some(-1), Some(999)] {
      let q = WsprQuery {
        callsign: Some("BG7XYZ".into()),
        grid: None,
        band,
        minutes: None,
      };
      assert!(build_query(&q).is_err(), "{band:?}");
    }
  }

  #[test]
  fn grid_prefix_matches_mixed_case_on_both_ends() {
    let mut q = WsprQuery {
      callsign: None,
      grid: Some("JN48fw".into()),
      band: Some(40),
      minutes: None,
    };
    let (key, sql) = build_query(&q).unwrap();
    assert!(sql.contains("startsWith(upper(tx_loc), 'JN48FW')"));
    assert!(sql.contains("startsWith(upper(rx_loc), 'JN48FW')"));
    assert!(sql.contains("band = 40"));
    q.grid = Some("jn48FW".into());
    assert_eq!(build_query(&q).unwrap(), (key, sql));
  }

  #[test]
  fn distinguishes_empty_results_from_upstream_errors() {
    assert!(parse(r#"{"data":[]}"#).unwrap().spots.is_empty());
    assert!(parse(r#"{"error":"unavailable"}"#).is_err());
  }

  #[test]
  fn builds_bounded_query_and_parses_rows() {
    let q = WsprQuery {
      callsign: Some("bg7xyz".into()),
      grid: None,
      band: Some(20),
      minutes: Some(15),
    };
    let (_, sql) = build_query(&q).unwrap();
    assert!(sql.contains("INTERVAL 15 MINUTE"));
    assert!(sql.contains("BG7XYZ"));
    assert!(sql.contains("band = 20"));
    let body = r#"{"data":[{"time":"2026-12-23 06:36:00","tx_sign":"BG7XYZ","rx_sign":"DJ6DK","tx_loc":"OM89","rx_loc":"JN48fw","snr":-16,"power":7,"frequency":14097100,"band":20}]}"#;
    let p = parse(body).unwrap();
    assert_eq!(p.spots[0].tx, "BG7XYZ");
    assert_eq!(p.spots[0].rx_grid, "JN48FW");
    assert_eq!(p.spots[0].snr, -16);
  }
}
