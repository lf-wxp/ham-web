//! NOAA SWPC R / S / G 等级代理：当前值与未来的概率或预报。

use std::collections::BTreeMap;
use std::sync::Arc;
use std::time::Duration;

use anyhow::Context;
use axum::response::Response;
use serde::{Deserialize, Serialize};

use crate::cache::JsonCache;

const URL: &str = "https://services.swpc.noaa.gov/products/noaa-scales.json";
const CACHE_TTL: Duration = Duration::from_secs(300);
const MAX_BODY: u64 = 1 << 16;

#[derive(Deserialize)]
struct ScaleField {
  #[serde(rename = "Scale")]
  scale: Option<String>,
  #[serde(rename = "Text")]
  text: Option<String>,
  #[serde(rename = "MinorProb")]
  minor_prob: Option<String>,
  #[serde(rename = "MajorProb")]
  major_prob: Option<String>,
  #[serde(rename = "Prob")]
  prob: Option<String>,
}

#[derive(Deserialize)]
struct DayRaw {
  #[serde(rename = "DateStamp")]
  date: String,
  #[serde(rename = "TimeStamp")]
  time: String,
  #[serde(rename = "R")]
  r: ScaleField,
  #[serde(rename = "S")]
  s: ScaleField,
  #[serde(rename = "G")]
  g: ScaleField,
}

#[derive(Serialize)]
struct ScaleOut {
  scale: Option<String>,
  text: Option<String>,
  minor_prob: Option<String>,
  major_prob: Option<String>,
  prob: Option<String>,
}

#[derive(Serialize)]
struct DayOut {
  date: String,
  time: String,
  r: ScaleOut,
  s: ScaleOut,
  g: ScaleOut,
}

#[derive(Serialize)]
struct ScalesPayload {
  source: &'static str,
  current: DayOut,
  days: Vec<DayOut>,
}

fn map_scale(s: ScaleField) -> ScaleOut {
  ScaleOut {
    scale: s.scale,
    text: s.text,
    minor_prob: s.minor_prob,
    major_prob: s.major_prob,
    prob: s.prob,
  }
}

fn map_day(d: DayRaw) -> DayOut {
  DayOut {
    date: d.date,
    time: d.time,
    r: map_scale(d.r),
    s: map_scale(d.s),
    g: map_scale(d.g),
  }
}

fn parse(body: &str) -> anyhow::Result<ScalesPayload> {
  let mut raw: BTreeMap<i32, DayRaw> =
    serde_json::from_str(body).context("parse NOAA scales failed")?;
  let current = raw
    .remove(&0)
    .map(map_day)
    .context("NOAA scales missing current day")?;
  // 上游按相对日编号，负数是历史；缺预报时仍可显示现况。
  let days = raw.split_off(&1).into_values().map(map_day).collect();
  Ok(ScalesPayload {
    source: "NOAA SWPC",
    current,
    days,
  })
}

fn fetch_and_parse() -> anyhow::Result<ScalesPayload> {
  parse(&crate::util::get_text(URL, MAX_BODY, None)?)
}

pub type Cache = JsonCache;

/// `GET /api/noaa-scales` 处理器。
pub async fn handler(cache: Arc<Cache>) -> Response {
  cache
    .get(CACHE_TTL, fetch_and_parse, "NOAA scales unavailable")
    .await
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn parses_current_and_forecast_days() {
    let body = r#"{
      "0":{"DateStamp":"2026-12-23","TimeStamp":"06:28:00","R":{"Scale":"0","Text":"none","MinorProb":null,"MajorProb":null},"S":{"Scale":"0","Text":"none","Prob":null},"G":{"Scale":"0","Text":"none"}},
      "1":{"DateStamp":"2026-12-23","TimeStamp":"06:28:00","R":{"Scale":null,"Text":null,"MinorProb":"5","MajorProb":"1"},"S":{"Scale":null,"Text":null,"Prob":"1"},"G":{"Scale":"0","Text":"none"}},
      "-1":{"DateStamp":"2026-12-22","TimeStamp":"06:28:00","R":{"Scale":"0","Text":"none","MinorProb":null,"MajorProb":null},"S":{"Scale":"0","Text":"none","Prob":null},"G":{"Scale":"0","Text":"none"}}
    }"#;
    let p = parse(body).unwrap();
    assert_eq!(p.current.r.scale.as_deref(), Some("0"));
    assert_eq!(p.days.len(), 1);
    assert_eq!(p.days[0].r.minor_prob.as_deref(), Some("5"));
  }

  #[test]
  fn keeps_current_without_forecasts_and_sorts_positive_keys_numerically() {
    let day =
      |date| serde_json::json!({"DateStamp":date,"TimeStamp":"00:00:00","R":{},"S":{},"G":{}});
    let mut data = serde_json::json!({"0":day("2026-12-23")});
    assert!(parse(&data.to_string()).unwrap().days.is_empty());
    data["10"] = day("2027-01-02");
    data["2"] = day("2026-12-25");
    let p = parse(&data.to_string()).unwrap();
    assert_eq!(p.days[0].date, "2026-12-25");
    assert_eq!(p.days[1].date, "2027-01-02");
    assert!(parse("{}").is_err());
  }
}
