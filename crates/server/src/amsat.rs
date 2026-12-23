//! AMSAT 卫星状态代理：目录摘要与单星近期报告。报告数据 CC BY 4.0。

use std::sync::Arc;
use std::time::Duration;

use anyhow::Context;
use axum::extract::Query;
use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use serde::{Deserialize, Serialize};

use crate::cache::{JsonCache, KeyedJsonCache};

const CATALOG_URL: &str = "https://status.amsat.org/api/v1/catalog.php?include_stats=true";
const CACHE_TTL: Duration = Duration::from_secs(300);
const MAX_NAMES: usize = 128;
const MAX_PARALLEL: usize = 8;
const MAX_BODY: u64 = 2 << 20;
const USER_AGENT: &str = "ham-exam-web (https://ham.onlyxp.me)";

#[derive(Deserialize)]
pub struct AmsatQuery {
  name: Option<String>,
}

#[derive(Deserialize)]
struct CatalogWrap {
  data: Vec<RawSat>,
}

#[derive(Deserialize)]
struct RawSat {
  #[serde(default)]
  name: String,
  #[serde(default)]
  display_name: String,
  #[serde(default)]
  norad_cat_id: Option<u32>,
  #[serde(default)]
  report_count: Option<u32>,
  #[serde(default)]
  latest_observation_time: Option<String>,
}

#[derive(Deserialize)]
struct ReportsWrap {
  data: Vec<RawReport>,
}

#[derive(Deserialize)]
struct RawReport {
  #[serde(default)]
  name: String,
  #[serde(default)]
  observation_time: String,
  #[serde(default)]
  callsign: String,
  #[serde(default)]
  report: String,
  #[serde(default)]
  grid_square: String,
}

#[derive(Serialize)]
struct Sat {
  name: String,
  display_name: String,
  norad: Option<u32>,
  report_count: Option<u32>,
  latest_observation_time: Option<String>,
}

#[derive(Serialize)]
struct Report {
  name: String,
  observation_time: String,
  callsign: String,
  report: String,
  grid: String,
}

#[derive(Serialize)]
struct CatalogPayload {
  source: &'static str,
  attribution: &'static str,
  satellites: Vec<Sat>,
}

#[derive(Serialize)]
struct ReportsPayload {
  source: &'static str,
  attribution: &'static str,
  name: String,
  reports: Vec<Report>,
}

fn parse_catalog(body: &str) -> anyhow::Result<CatalogPayload> {
  let wrap: CatalogWrap = serde_json::from_str(body).context("parse AMSAT catalog failed")?;
  Ok(CatalogPayload {
    source: "AMSAT",
    attribution: "Satellite status data: AMSAT, https://status.amsat.org",
    satellites: wrap
      .data
      .into_iter()
      .filter(|s| !s.name.is_empty())
      .map(|s| Sat {
        name: s.name,
        display_name: s.display_name,
        norad: s.norad_cat_id,
        report_count: s.report_count,
        latest_observation_time: s.latest_observation_time,
      })
      .collect(),
  })
}

fn parse_reports(name: &str, body: &str) -> anyhow::Result<ReportsPayload> {
  let wrap: ReportsWrap = serde_json::from_str(body).context("parse AMSAT reports failed")?;
  Ok(ReportsPayload {
    source: "AMSAT",
    attribution: "Satellite status data: AMSAT, https://status.amsat.org",
    name: name.to_owned(),
    reports: wrap
      .data
      .into_iter()
      .map(|r| Report {
        name: r.name,
        observation_time: r.observation_time,
        callsign: r.callsign,
        report: r.report,
        grid: r.grid_square,
      })
      .collect(),
  })
}

fn fetch_catalog() -> anyhow::Result<CatalogPayload> {
  parse_catalog(&crate::util::get_text(
    CATALOG_URL,
    MAX_BODY,
    Some(USER_AGENT),
  )?)
}

fn fetch_reports(name: &str) -> anyhow::Result<ReportsPayload> {
  let url = format!(
    "https://status.amsat.org/api/v1/reports.php?name={}&hours=24&limit=25",
    crate::util::urlencode_query(name)
  );
  let body = crate::util::get_text(&url, MAX_BODY, Some(USER_AGENT))?;
  parse_reports(name, &body)
}

#[derive(Default)]
pub struct Cache {
  catalog: JsonCache,
  reports: Arc<KeyedJsonCache<MAX_NAMES, MAX_PARALLEL>>,
}

/// `GET /api/amsat-status` 处理器。
pub async fn handler(Query(q): Query<AmsatQuery>, cache: Arc<Cache>) -> Response {
  respond(q, &cache, fetch_reports).await
}

async fn respond(
  q: AmsatQuery,
  cache: &Cache,
  fetch: impl FnOnce(&str) -> anyhow::Result<ReportsPayload> + Send + 'static,
) -> Response {
  if let Some(name) = q.name.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
    if !crate::util::is_safe_token(name, &['_', '-', '[', ']', '/']) {
      return (StatusCode::BAD_REQUEST, "invalid satellite name").into_response();
    }
    let name = name.to_owned();
    return cache
      .reports
      .get(
        name.clone(),
        CACHE_TTL,
        async move { tokio::task::spawn_blocking(move || fetch(&name)).await? },
        "AMSAT status unavailable",
      )
      .await;
  }

  cache
    .catalog
    .get(CACHE_TTL, fetch_catalog, "AMSAT status unavailable")
    .await
}

#[cfg(test)]
mod tests {
  use std::sync::atomic::{AtomicUsize, Ordering};

  use super::*;

  fn query(name: &str) -> AmsatQuery {
    AmsatQuery {
      name: Some(name.to_owned()),
    }
  }

  #[tokio::test]
  async fn trims_names_and_shares_one_attempt_even_on_failure() {
    let cache = Cache::default();
    let calls = Arc::new(AtomicUsize::new(0));
    let request = |name: &str| {
      let calls = Arc::clone(&calls);
      respond(query(name), &cache, move |name| {
        if calls.fetch_add(1, Ordering::SeqCst) == 0 {
          anyhow::bail!("模拟报告服务不可用");
        }
        parse_reports(name, r#"{"data":[]}"#)
      })
    };
    let (a, b) = tokio::join!(request(" AO-91_[FM] "), request("AO-91_[FM]"));
    assert_eq!(a.status(), StatusCode::SERVICE_UNAVAILABLE);
    assert_eq!(b.status(), StatusCode::SERVICE_UNAVAILABLE);
    assert_eq!(calls.load(Ordering::SeqCst), 1);
    let (a, b, c) = tokio::join!(request("AO-91_[FM]"), request("AO-91_[FM]"), request("ISS"));
    for (response, name) in [(a, "AO-91_[FM]"), (b, "AO-91_[FM]"), (c, "ISS")] {
      assert_eq!(response.status(), StatusCode::OK);
      let body = axum::body::to_bytes(response.into_body(), 1024)
        .await
        .unwrap();
      assert_eq!(
        serde_json::from_slice::<serde_json::Value>(&body).unwrap()["name"],
        name
      );
    }
    assert_eq!(request(" ISS ").await.status(), StatusCode::OK);
    assert_eq!(request("ISS?").await.status(), StatusCode::BAD_REQUEST);
    assert_eq!(calls.load(Ordering::SeqCst), 3);
  }

  #[tokio::test]
  async fn evicts_old_names_at_capacity() {
    assert_eq!(CACHE_TTL, Duration::from_secs(300));
    let cache = Cache::default();
    let calls = Arc::new(AtomicUsize::new(0));
    let request = |id| {
      let calls = Arc::clone(&calls);
      respond(query(&format!("SAT-{id}")), &cache, move |name| {
        calls.fetch_add(1, Ordering::SeqCst);
        parse_reports(name, r#"{"data":[]}"#)
      })
    };
    for id in 0..=MAX_NAMES {
      assert_eq!(request(id).await.status(), StatusCode::OK);
    }
    assert_eq!(request(MAX_NAMES).await.status(), StatusCode::OK);
    assert_eq!(calls.load(Ordering::SeqCst), MAX_NAMES + 1);
    assert_eq!(request(0).await.status(), StatusCode::OK);
    assert_eq!(calls.load(Ordering::SeqCst), MAX_NAMES + 2);
  }

  #[test]
  fn parses_catalog_and_reports() {
    let cat = parse_catalog(
      r#"{"data":[{"name":"AO-91_[FM]","display_name":"AO-91 [FM]","norad_cat_id":43017,"report_count":2,"latest_observation_time":"2026-12-23T05:52:27Z"}]}"#,
    )
    .unwrap();
    assert_eq!(cat.satellites[0].norad, Some(43017));
    let reps = parse_reports(
      "AO-91_[FM]",
      r#"{"data":[{"name":"AO-91_[FM]","observation_time":"2026-12-23T05:52:27Z","callsign":"OM2AMR","report":"Not Heard","grid_square":"JN88wq"}]}"#,
    )
    .unwrap();
    assert_eq!(reps.reports[0].report, "Not Heard");
  }
}
