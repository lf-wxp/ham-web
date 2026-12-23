//! NOAA SWPC 太阳风摘要代理：当前风速与 Bt / Bz。
//!
//! 与 HamQSL 的小时值分开提供，页面以后可以并列展示，不互相覆盖。

use std::sync::Arc;
use std::time::Duration;

use anyhow::Context;
use axum::response::Response;
use serde::{Deserialize, Serialize};

use crate::cache::JsonCache;

const SPEED_URL: &str = "https://services.swpc.noaa.gov/products/summary/solar-wind-speed.json";
const MAG_URL: &str = "https://services.swpc.noaa.gov/products/summary/solar-wind-mag-field.json";
const CACHE_TTL: Duration = Duration::from_secs(60);
const MAX_BODY: u64 = 1 << 16;

#[derive(Deserialize)]
struct SpeedRow {
  proton_speed: Option<f64>,
  time_tag: Option<String>,
}

#[derive(Deserialize)]
struct MagRow {
  bt: Option<f64>,
  bz_gsm: Option<f64>,
  time_tag: Option<String>,
}

#[derive(Serialize)]
struct SolarWindPayload {
  source: &'static str,
  speed_kms: Option<f64>,
  speed_time: Option<String>,
  bt_nt: Option<f64>,
  bz_nt: Option<f64>,
  mag_time: Option<String>,
}

fn parse_speed(body: &str) -> anyhow::Result<SpeedRow> {
  let rows: Vec<SpeedRow> = serde_json::from_str(body).context("parse solar wind speed failed")?;
  rows
    .into_iter()
    .next()
    .context("solar wind speed summary empty")
}

fn parse_mag(body: &str) -> anyhow::Result<MagRow> {
  let rows: Vec<MagRow> = serde_json::from_str(body).context("parse solar wind mag failed")?;
  rows
    .into_iter()
    .next()
    .context("solar wind mag summary empty")
}

fn fetch_and_parse() -> anyhow::Result<SolarWindPayload> {
  let speed = parse_speed(&crate::util::get_text(SPEED_URL, MAX_BODY, None)?)?;
  let mag = parse_mag(&crate::util::get_text(MAG_URL, MAX_BODY, None)?)?;
  Ok(SolarWindPayload {
    source: "NOAA SWPC",
    speed_kms: speed.proton_speed,
    speed_time: speed.time_tag,
    bt_nt: mag.bt,
    bz_nt: mag.bz_gsm,
    mag_time: mag.time_tag,
  })
}

pub type Cache = JsonCache;

/// `GET /api/solar-wind` 处理器。
pub async fn handler(cache: Arc<Cache>) -> Response {
  cache
    .get(CACHE_TTL, fetch_and_parse, "solar wind unavailable")
    .await
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn parses_summary_rows() {
    let speed = parse_speed(r#"[{"proton_speed":316,"time_tag":"2026-12-23T06:24:00Z"}]"#).unwrap();
    assert_eq!(speed.proton_speed, Some(316.0));
    let mag = parse_mag(r#"[{"bt":3,"bz_gsm":-0.3,"time_tag":"2026-12-23T06:25:00Z"}]"#).unwrap();
    assert_eq!(mag.bt, Some(3.0));
    assert_eq!(mag.bz_gsm, Some(-0.3));
  }
}
