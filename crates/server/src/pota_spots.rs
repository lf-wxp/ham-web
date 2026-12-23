//! POTA 激活 spots 代理：当前正在激活的公园台。详情查询仍走 `/api/pota`。

use std::sync::Arc;
use std::time::{Duration, Instant};

use anyhow::Context;
use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use tokio::sync::Mutex;

const URL: &str = "https://api.pota.app/spot/activator";
const CACHE_TTL: Duration = Duration::from_secs(60);
const MAX_BODY: u64 = 2 << 20;
const MAX_SPOTS: usize = 200;
const USER_AGENT: &str = "ham-exam-web (https://ham.onlyxp.me)";

#[derive(Deserialize)]
struct RawSpot {
  #[serde(default)]
  activator: String,
  #[serde(default)]
  frequency: String,
  #[serde(default)]
  mode: String,
  #[serde(default)]
  reference: String,
  #[serde(default)]
  name: String,
  #[serde(default)]
  spotter: String,
  #[serde(default, rename = "spotTime")]
  spot_time: String,
  #[serde(default)]
  comments: String,
  #[serde(default)]
  grid6: Option<String>,
  #[serde(default)]
  latitude: Option<f64>,
  #[serde(default)]
  longitude: Option<f64>,
  #[serde(default)]
  expire: Option<i64>,
  #[serde(default)]
  invalid: Option<Value>,
}

impl RawSpot {
  fn is_invalid(&self) -> bool {
    match &self.invalid {
      None | Some(Value::Bool(false)) => false,
      Some(Value::Number(n)) => n.as_f64() != Some(0.0),
      Some(Value::String(s)) => {
        let s = s.trim();
        !s.is_empty() && s != "0" && !s.eq_ignore_ascii_case("false")
      }
      _ => true,
    }
  }
}

#[derive(Serialize)]
struct Spot {
  activator: String,
  freq_khz: Option<f64>,
  mode: String,
  reference: String,
  name: String,
  spotter: String,
  spot_time: String,
  comments: String,
  grid: Option<String>,
  latitude: Option<f64>,
  longitude: Option<f64>,
  #[serde(skip)]
  expire: Option<i64>,
}

#[derive(Serialize)]
struct ActiveSpot<'a> {
  #[serde(flatten)]
  spot: &'a Spot,
  expire_secs: Option<i64>,
}

#[derive(Serialize)]
struct Payload<'a> {
  source: &'static str,
  spots: Vec<ActiveSpot<'a>>,
}

fn parse(body: &str) -> anyhow::Result<Vec<Spot>> {
  let raw: Vec<RawSpot> = serde_json::from_str(body).context("parse POTA spots failed")?;
  Ok(
    raw
      .into_iter()
      .filter(|s| !s.is_invalid() && !s.activator.trim().is_empty())
      .map(|s| Spot {
        freq_khz: s.frequency.parse().ok(),
        activator: s.activator,
        mode: s.mode,
        reference: s.reference,
        name: s.name,
        spotter: s.spotter,
        spot_time: s.spot_time,
        comments: s.comments,
        grid: s.grid6.filter(|g| !g.is_empty()),
        latitude: s.latitude,
        longitude: s.longitude,
        expire: s.expire,
      })
      .collect(),
  )
}

fn active_spots(spots: &[Spot], age: Duration) -> Payload<'_> {
  // expire 是取数时的剩余秒数，不是 Unix 时刻。命中缓存（含降级）也要扣掉已过时间。
  let elapsed = age.as_secs() as i64;
  let spots = spots
    .iter()
    .filter(|spot| spot.expire.is_none_or(|secs| secs > elapsed))
    .take(MAX_SPOTS)
    .map(|spot| ActiveSpot {
      spot,
      expire_secs: spot.expire.map(|secs| secs - elapsed),
    })
    .collect();
  Payload {
    source: "POTA",
    spots,
  }
}

fn fetch_and_parse() -> anyhow::Result<Vec<Spot>> {
  parse(&crate::util::get_text(URL, MAX_BODY, Some(USER_AGENT))?)
}

// 缓存原始倒计时而非固定 JSON；异步锁保证并发请求只回源一次。
#[derive(Default)]
pub struct Cache {
  inner: Mutex<Option<(Instant, Vec<Spot>)>>,
}

/// `GET /api/pota/spots` 处理器。
pub async fn handler(cache: Arc<Cache>) -> Response {
  let mut cached = cache.inner.lock().await;
  if cached
    .as_ref()
    .is_none_or(|(at, _)| at.elapsed() >= CACHE_TTL)
  {
    match tokio::task::spawn_blocking(fetch_and_parse).await {
      Ok(Ok(spots)) => *cached = Some((Instant::now(), spots)),
      Ok(Err(e)) => tracing::error!("fetch POTA spots failed: {e:#}"),
      Err(e) => tracing::error!("spawn_blocking failed: {e:#}"),
    }
  }
  let Some((at, spots)) = cached.as_ref() else {
    return (StatusCode::SERVICE_UNAVAILABLE, "POTA spots unavailable").into_response();
  };
  let age = at.elapsed();
  let mut response = axum::Json(active_spots(spots, age)).into_response();
  if age >= CACHE_TTL {
    crate::cache::mark_stale(&mut response);
  }
  response
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn drops_invalid_and_parses_freq() {
    let body = r#"[
      {"activator":"BG9JPH","frequency":"14075","mode":"FT8","reference":"CN-0321","name":"Park","spotter":"BG0GG","spotTime":"2026-12-23T06:25:34","comments":"","grid6":"OM36wa","latitude":36.0,"longitude":107.8,"expire":100,"invalid":null},
      {"activator":"XX1XX","frequency":"1","mode":"CW","reference":"XX-1","name":"Bad","spotter":"YY","spotTime":"","comments":"","invalid":"yes"}
    ]"#;
    let spots = parse(body).unwrap();
    let p = active_spots(&spots, Duration::ZERO);
    assert_eq!(p.spots.len(), 1);
    assert_eq!(p.spots[0].spot.freq_khz, Some(14075.0));
    assert_eq!(p.spots[0].spot.reference, "CN-0321");
  }

  #[test]
  fn filters_expired_and_invalid_spots_on_fresh_and_stale_reads() {
    let spots = parse(
      r#"[
      {"activator":"A","expire":0},{"activator":"B","expire":-1},
      {"activator":"C","expire":90,"invalid":true},{"activator":"D","expire":90,"invalid":1},
      {"activator":"E","expire":10,"invalid":false},{"activator":"F","expire":90,"invalid":0}
    ]"#,
    )
    .unwrap();
    assert_eq!(active_spots(&spots, Duration::ZERO).spots.len(), 2);
    let cached = serde_json::to_value(active_spots(&spots, Duration::from_secs(10))).unwrap();
    let rows = cached["spots"].as_array().unwrap();
    assert_eq!(rows.len(), 1);
    assert_eq!(rows[0]["activator"], "F");
    assert_eq!(rows[0]["expire_secs"], 80);
    assert!(rows[0].get("expire").is_none());
    assert!(
      active_spots(&spots, Duration::from_secs(90))
        .spots
        .is_empty()
    );
  }
}
