//! WWFF Spotline 代理：最近 spots 与进行中议程。缓存 30 秒，遵守上游刷新间隔。

use std::sync::Arc;
use std::time::{Duration, Instant};

use anyhow::Context;
use axum::http::StatusCode;
use axum::response::Response;
use serde::{Deserialize, Serialize};
use tokio::sync::Mutex;

use crate::cache::{json_err, json_ok, mark_stale};

const SPOTS_URL: &str = "https://spots.wwff.co/static/spots.json";
const AGENDA_URL: &str = "https://spots.wwff.co/static/agendas_active.json";
const CACHE_TTL: Duration = Duration::from_secs(30);
const MAX_BODY: u64 = 2 << 20;
const MAX_SPOTS: usize = 200;
const USER_AGENT: &str = "ham-exam-web (https://ham.onlyxp.me)";

#[derive(Deserialize)]
struct RawSpot {
  #[serde(default)]
  activator: String,
  #[serde(default)]
  frequency_khz: Option<f64>,
  #[serde(default)]
  mode: String,
  #[serde(default)]
  reference: String,
  #[serde(default)]
  reference_name: String,
  #[serde(default)]
  remarks: String,
  #[serde(default)]
  spotter: String,
  #[serde(default)]
  latitude: Option<f64>,
  #[serde(default)]
  longitude: Option<f64>,
  #[serde(default)]
  spot_time: Option<i64>,
}

#[derive(Deserialize)]
struct RawAgenda {
  #[serde(default)]
  activator_call: String,
  #[serde(default)]
  reference: String,
  #[serde(default)]
  utc_start: String,
  #[serde(default)]
  utc_end: String,
  #[serde(default)]
  band: String,
  #[serde(default)]
  mode: String,
  #[serde(default)]
  remarks: String,
}

#[derive(Serialize)]
struct Spot {
  activator: String,
  freq_khz: Option<f64>,
  mode: String,
  reference: String,
  name: String,
  remarks: String,
  spotter: String,
  latitude: Option<f64>,
  longitude: Option<f64>,
  spot_time: Option<i64>,
  ended: bool,
}

#[derive(Serialize)]
struct Agenda {
  activator: String,
  reference: String,
  utc_start: String,
  utc_end: String,
  band: String,
  mode: String,
  remarks: String,
}

#[derive(Serialize)]
struct Payload {
  source: &'static str,
  spots: Vec<Spot>,
  agendas: Vec<Agenda>,
}

fn ended(remarks: &str) -> bool {
  remarks.to_ascii_uppercase().contains("QRT")
}

fn parse(spots_body: &str, agenda_body: &str) -> anyhow::Result<Payload> {
  let raw_spots: Vec<RawSpot> =
    serde_json::from_str(spots_body).context("parse WWFF spots failed")?;
  let raw_agendas: Vec<RawAgenda> =
    serde_json::from_str(agenda_body).context("parse WWFF agendas failed")?;
  let spots = raw_spots
    .into_iter()
    .filter(|s| !s.activator.is_empty())
    .take(MAX_SPOTS)
    .map(|s| Spot {
      ended: ended(&s.remarks),
      activator: s.activator,
      freq_khz: s.frequency_khz,
      mode: s.mode,
      reference: s.reference,
      name: s.reference_name,
      remarks: s.remarks,
      spotter: s.spotter,
      latitude: s.latitude,
      longitude: s.longitude,
      spot_time: s.spot_time,
    })
    .collect();
  let agendas = raw_agendas
    .into_iter()
    .filter(|a| !a.activator_call.is_empty())
    .map(|a| Agenda {
      activator: a.activator_call,
      reference: a.reference,
      utc_start: a.utc_start,
      utc_end: a.utc_end,
      band: a.band,
      mode: a.mode,
      remarks: a.remarks,
    })
    .collect();
  Ok(Payload {
    source: "WWFF Spotline",
    spots,
    agendas,
  })
}

#[derive(Default)]
struct Snapshot {
  finished: Option<Instant>,
  json: Option<String>,
  stale: bool,
}

impl Snapshot {
  fn response(&self) -> Response {
    let Some(json) = &self.json else {
      return json_err(StatusCode::SERVICE_UNAVAILABLE, "WWFF spots unavailable");
    };
    let mut response = json_ok(json.clone());
    if self.stale {
      mark_stale(&mut response);
    }
    response
  }
}

#[derive(Default)]
pub struct Cache {
  snapshot: Arc<Mutex<Snapshot>>,
}

/// `GET /api/wwff/spots` 处理器。
pub async fn handler(cache: Arc<Cache>) -> Response {
  respond(&cache, |url| {
    crate::util::get_text(url, MAX_BODY, Some(USER_AGENT))
  })
  .await
}

async fn respond(
  cache: &Cache,
  fetch: impl Fn(&str) -> anyhow::Result<String> + Send + 'static,
) -> Response {
  let mut snapshot = Arc::clone(&cache.snapshot).lock_owned().await;
  if snapshot.finished.is_some_and(|at| at.elapsed() < CACHE_TTL) {
    return snapshot.response();
  }

  // 两个 URL 共用一轮冷却，从整轮结束起算，第二个资源失败也不会提前重拉第一个。
  // 阻塞任务不能随客户端断开而取消，因此把锁和更新时间的责任一起交给后台任务。
  tokio::spawn(async move {
    let result = tokio::task::spawn_blocking(move || -> anyhow::Result<String> {
      let spots = fetch(SPOTS_URL)?;
      let agendas = fetch(AGENDA_URL)?;
      Ok(serde_json::to_string(&parse(&spots, &agendas)?)?)
    })
    .await
    .context("WWFF fetch task failed")
    .and_then(|r| r);
    snapshot.finished = Some(Instant::now());
    snapshot.stale = result.is_err();
    match result {
      Ok(json) => snapshot.json = Some(json),
      Err(e) => tracing::error!("fetch WWFF failed: {e:#}"),
    }
    snapshot.response()
  })
  .await
  .unwrap_or_else(|_| json_err(StatusCode::SERVICE_UNAVAILABLE, "WWFF spots unavailable"))
}

#[cfg(test)]
mod tests {
  use std::sync::atomic::{AtomicUsize, Ordering};

  use super::*;

  #[derive(Default)]
  struct Calls {
    spots: AtomicUsize,
    agendas: AtomicUsize,
  }

  impl Calls {
    fn fetch(&self, url: &str, fail: Option<&str>) -> anyhow::Result<String> {
      match url {
        SPOTS_URL => self.spots.fetch_add(1, Ordering::SeqCst),
        AGENDA_URL => self.agendas.fetch_add(1, Ordering::SeqCst),
        _ => panic!("未预期的上游地址"),
      };
      anyhow::ensure!(Some(url) != fail, "模拟资源不可用");
      Ok("[]".to_owned())
    }

    fn counts(&self) -> (usize, usize) {
      (
        self.spots.load(Ordering::SeqCst),
        self.agendas.load(Ordering::SeqCst),
      )
    }
  }

  #[tokio::test]
  async fn throttles_both_resources_across_partial_failure_and_recovery() {
    let cache = Cache::default();
    let calls = Arc::new(Calls::default());
    let request = |fail: Option<&'static str>| {
      let calls = Arc::clone(&calls);
      respond(&cache, move |url| calls.fetch(url, fail))
    };
    let (a, b) = tokio::join!(request(Some(AGENDA_URL)), request(Some(AGENDA_URL)));
    assert_eq!(a.status(), StatusCode::SERVICE_UNAVAILABLE);
    assert_eq!(b.status(), StatusCode::SERVICE_UNAVAILABLE);
    cache.snapshot.lock().await.finished = Some(Instant::now() - Duration::from_secs(29));
    assert_eq!(
      request(None).await.status(),
      StatusCode::SERVICE_UNAVAILABLE
    );
    assert_eq!(calls.counts(), (1, 1));

    cache.snapshot.lock().await.finished = Some(Instant::now() - Duration::from_secs(30));
    assert_eq!(request(None).await.status(), StatusCode::OK);
    assert_eq!(calls.counts(), (2, 2));
    cache.snapshot.lock().await.finished = Some(Instant::now() - CACHE_TTL);
    for response in [request(Some(AGENDA_URL)).await, request(None).await] {
      assert_eq!(response.status(), StatusCode::OK);
      assert_eq!(response.headers()["x-cache"], "stale");
    }
    assert_eq!(calls.counts(), (3, 3));

    cache.snapshot.lock().await.finished = Some(Instant::now() - CACHE_TTL);
    let fresh = request(None).await;
    assert_eq!(fresh.status(), StatusCode::OK);
    assert!(!fresh.headers().contains_key("x-cache"));
    assert_eq!(calls.counts(), (4, 4));
  }

  #[tokio::test]
  async fn disconnect_during_first_resource_does_not_bypass_cooldown() {
    let cache = Arc::new(Cache::default());
    let calls = Arc::new(Calls::default());
    let (started, mut wait) = tokio::sync::mpsc::unbounded_channel();
    let (release, gate) = std::sync::mpsc::channel();
    let first = {
      let cache = Arc::clone(&cache);
      let calls = Arc::clone(&calls);
      tokio::spawn(async move {
        respond(&cache, move |url| {
          started.send(())?;
          gate.recv_timeout(Duration::from_secs(2))?;
          calls.fetch(url, Some(SPOTS_URL))
        })
        .await
      })
    };
    wait.recv().await.unwrap();
    first.abort();
    assert!(first.await.unwrap_err().is_cancelled());
    release.send(()).unwrap();
    let again = Arc::clone(&calls);
    let response = respond(&cache, move |url| again.fetch(url, None)).await;
    assert_eq!(response.status(), StatusCode::SERVICE_UNAVAILABLE);
    assert_eq!(calls.counts(), (1, 0));
  }

  #[test]
  fn marks_qrt_and_keeps_agenda() {
    let spots = r#"[{"activator":"JA1AAA","frequency_khz":7041.0,"mode":"FT8","reference":"JAFF-1","reference_name":"Park","remarks":"QRT","spotter":"JA1BBB","latitude":35.0,"longitude":135.0,"spot_time":1}]"#;
    let agendas = r#"[{"activator_call":"DL/HB9BIN/P","reference":"DLFF-0124","utc_start":"2026-11-30 10:00:00","utc_end":"2026-12-30 10:00:00","band":"20m","mode":"CW","remarks":""}]"#;
    let p = parse(spots, agendas).unwrap();
    assert!(p.spots[0].ended);
    assert_eq!(p.agendas[0].reference, "DLFF-0124");
  }
}
