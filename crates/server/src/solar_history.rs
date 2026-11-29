//! 太阳通量日粒度历史：代理 NOAA SWPC 的 F10.7 观测，供仪表盘画近 30 天趋势。
//!
//! 上游每天三条（Morning / Noon / Afternoon）。同一天优先取 Noon（与 90 天均值同一份记录），
//! 没有 Noon 时退回当天最后一条；输出按日期升序，前端自行截取需要的天数。

use std::collections::BTreeMap;
use std::sync::Arc;
use std::time::Duration;

use anyhow::Context;
use axum::response::Response;
use serde::Serialize;

use crate::cache::JsonCache;

/// NOAA SWPC 日 F10.7 观测。
const NOAA_URL: &str = "https://services.swpc.noaa.gov/json/f107_cm_flux.json";
/// 日粒度数据每天只更新几次，缓存 1 小时足够。
const CACHE_TTL: Duration = Duration::from_secs(3600);
/// 上游响应体上限。
const MAX_BODY: u64 = 1 << 20;

/// 一天的通量读数。
#[derive(Debug, Clone, PartialEq, Serialize)]
struct HistoryPoint {
  /// `YYYY-MM-DD`。
  date: String,
  /// sfu。
  flux: f64,
}

/// 返回给前端的 JSON。
#[derive(Debug, Clone, PartialEq, Serialize)]
struct SolarHistoryPayload {
  source: &'static str,
  days: Vec<HistoryPoint>,
}

/// 把 NOAA 原始数组整理成「每天一个点」。
///
/// 输入按时间倒序；`Noon` 优先（与 90 天均值同一份记录），否则取当天最后出现的一条。
/// 认得 `time_tag` 与 `flux` 两个字段，其它字段忽略；无法解析的条目直接跳过
/// （含前 10 个字节落在多字节字符中间的 `time_tag`，避免切片 panic）。
fn parse_history(body: &str) -> anyhow::Result<Vec<HistoryPoint>> {
  let raw: Vec<serde_json::Value> =
    serde_json::from_str(body).context("parse NOAA f107 json failed")?;
  // date → (优先级, flux)；优先级 2 = Noon，1 = 其它。
  let mut by_day: BTreeMap<String, (u8, f64)> = BTreeMap::new();
  for item in raw {
    let Some(time) = item.get("time_tag").and_then(|v| v.as_str()) else {
      continue;
    };
    let Some(flux) = item.get("flux").and_then(|v| v.as_f64()) else {
      continue;
    };
    if !flux.is_finite() || flux <= 0.0 || time.len() < 10 || !time.is_char_boundary(10) {
      continue;
    }
    let date = time[..10].to_owned();
    let priority =
      u8::from(item.get("reporting_schedule").and_then(|v| v.as_str()) == Some("Noon")) + 1;
    let entry = by_day.entry(date).or_insert((0, flux));
    if priority >= entry.0 {
      *entry = (priority, flux);
    }
  }
  Ok(
    by_day
      .into_iter()
      .map(|(date, (_, flux))| HistoryPoint { date, flux })
      .collect(),
  )
}

/// 拉取并解析 NOAA（同步，在 `spawn_blocking` 中执行）。
fn fetch_and_parse() -> anyhow::Result<SolarHistoryPayload> {
  let mut res = crate::util::http_agent()
    .get(NOAA_URL)
    .call()
    .context("fetch NOAA f107 failed")?;
  let body = res
    .body_mut()
    .with_config()
    .limit(MAX_BODY)
    .read_to_string()
    .context("read NOAA f107 body failed")?;
  Ok(SolarHistoryPayload {
    source: "NOAA SWPC",
    days: parse_history(&body)?,
  })
}

/// 太阳通量历史缓存。
pub type Cache = JsonCache;

/// `GET /api/solar/history` 处理器。
pub async fn handler(cache: Arc<Cache>) -> Response {
  cache
    .get(CACHE_TTL, fetch_and_parse, "solar history unavailable")
    .await
}

#[cfg(test)]
mod tests {
  use super::parse_history;

  #[test]
  fn one_point_per_day_prefers_noon() {
    let body = r#"[
      {"time_tag":"2026-11-27T22:00:00","flux":91.0,"reporting_schedule":"Afternoon"},
      {"time_tag":"2026-11-27T20:00:00","flux":89.0,"reporting_schedule":"Noon"},
      {"time_tag":"2026-11-26T20:00:00","flux":93.0,"reporting_schedule":"Noon"},
      {"time_tag":"2026-11-26T17:00:00","flux":95.0,"reporting_schedule":"Morning"}
    ]"#;
    let days = parse_history(body).unwrap();
    assert_eq!(days.len(), 2);
    assert_eq!(days[0].date, "2026-11-26");
    assert!((days[0].flux - 93.0).abs() < 1e-9);
    assert_eq!(days[1].date, "2026-11-27");
    assert!((days[1].flux - 89.0).abs() < 1e-9);
  }

  #[test]
  fn falls_back_to_last_entry_without_noon() {
    let body = r#"[
      {"time_tag":"2026-11-27T22:00:00","flux":91.0,"reporting_schedule":"Afternoon"},
      {"time_tag":"2026-11-27T17:00:00","flux":95.0,"reporting_schedule":"Morning"}
    ]"#;
    let days = parse_history(body).unwrap();
    assert_eq!(days.len(), 1);
    assert!((days[0].flux - 95.0).abs() < 1e-9);
  }

  #[test]
  fn skips_time_tags_that_are_not_ascii_dates() {
    // 第 10 个字节落在多字节字符中间：直接切 `time[..10]` 会 panic，必须整条跳过。
    let body = r#"[
      {"time_tag":"2026-11-2七日T20:00:00","flux":91.0,"reporting_schedule":"Noon"},
      {"time_tag":"2026-11-26T20:00:00","flux":93.0,"reporting_schedule":"Noon"}
    ]"#;
    let days = parse_history(body).unwrap();
    assert_eq!(days.len(), 1);
    assert_eq!(days[0].date, "2026-11-26");
  }

  #[test]
  fn skips_bad_entries() {
    let body = r#"[
      {"time_tag":"2026-11-27T20:00:00","flux":null},
      {"time_tag":"bad","flux":100.0},
      {"time_tag":"2026-11-27T20:00:00","flux":-1.0},
      {"time_tag":"2026-11-26T20:00:00","flux":93.0}
    ]"#;
    let days = parse_history(body).unwrap();
    assert_eq!(days.len(), 1);
    assert_eq!(days[0].date, "2026-11-26");
  }
}
