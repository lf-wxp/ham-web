//! PSK Reporter 代理：数字模式实时接收报告。
//!
//! 默认按发送呼号查「谁收到了我」。也可按接收呼号查「我收到了谁」，或按网格查附近报告。
//! 上游要求约 5 分钟取一次，并带 `appcontact`。

use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use anyhow::{Context, bail};
use axum::extract::Query;
use axum::http::StatusCode;
use axum::http::header::CONTENT_TYPE;
use axum::response::{IntoResponse, Response};
use serde::{Deserialize, Serialize};
use tracing::error;

use crate::cache::Inflight;

/// 缓存时长：上游要求约 5 分钟取一次。
const CACHE_TTL: Duration = Duration::from_secs(300);
/// 上游响应体上限。
const MAX_BODY: u64 = 8 << 20;
/// 缓存条目上限。
const MAX_ENTRIES: usize = 1000;
const APP_CONTACT: &str = "ham-exam-web";

/// 查询参数。`callsign` 保持旧口径（发送方）；`receiver` / `grid` 为新增问法。
#[derive(Deserialize)]
pub struct PskQuery {
  callsign: Option<String>,
  receiver: Option<String>,
  grid: Option<String>,
}

/// 返回给前端的一条接收报告。
#[derive(Serialize, Clone)]
struct PskReport {
  sender: String,
  receiver: String,
  freq_khz: f64,
  band: String,
  mode: String,
  snr: i32,
  flow_start_seconds: i64,
  sender_locator: String,
  receiver_locator: String,
}

/// 上游返回结构（仅取需要的字段）。
#[derive(Deserialize)]
struct Upstream {
  #[serde(default, rename = "receptionReports")]
  reception_reports: Vec<UpstreamReport>,
}

#[derive(Deserialize)]
struct UpstreamReport {
  #[serde(default, rename = "senderCallsign")]
  sender_callsign: String,
  #[serde(default, rename = "receiverCallsign")]
  receiver_callsign: String,
  #[serde(default)]
  frequency: f64,
  #[serde(default)]
  mode: String,
  #[serde(default, rename = "sNR")]
  snr: i32,
  #[serde(default, rename = "flowStartSeconds")]
  flow_start_seconds: i64,
  #[serde(default, rename = "senderLocator")]
  sender_locator: String,
  #[serde(default, rename = "receiverLocator")]
  receiver_locator: String,
}

enum QueryKind {
  Sender(String),
  Receiver(String),
  Grid(String),
}

impl QueryKind {
  fn cache_key(&self) -> String {
    match self {
      Self::Sender(c) => format!("s:{c}"),
      Self::Receiver(c) => format!("r:{c}"),
      Self::Grid(g) => format!("g:{g}"),
    }
  }

  fn url(&self) -> String {
    let (param, value) = match self {
      Self::Sender(c) => ("senderCallsign", c),
      Self::Receiver(c) => ("receiverCallsign", c),
      Self::Grid(g) => ("receiverLocator", g),
    };
    format!(
      "https://pskreporter.info/pskqueryapi?{param}={}&appcontact={}&rronly=1",
      crate::util::urlencode_query(value),
      crate::util::urlencode_query(APP_CONTACT)
    )
  }

  fn has_counterpart(&self, report: &UpstreamReport) -> bool {
    // 按呼号查询时上游可能省略已知的一端；按网格查询则两端都未知。
    let sender = !report.sender_callsign.trim().is_empty();
    let receiver = !report.receiver_callsign.trim().is_empty();
    match self {
      Self::Sender(_) => receiver,
      Self::Receiver(_) => sender,
      Self::Grid(_) => sender && receiver,
    }
  }
}

fn parse_query(q: &PskQuery) -> anyhow::Result<QueryKind> {
  let sender = q
    .callsign
    .as_deref()
    .map(str::trim)
    .filter(|s| !s.is_empty())
    .map(str::to_uppercase);
  let receiver = q
    .receiver
    .as_deref()
    .map(str::trim)
    .filter(|s| !s.is_empty())
    .map(str::to_uppercase);
  let grid = q
    .grid
    .as_deref()
    .map(str::trim)
    .filter(|s| !s.is_empty())
    .map(str::to_uppercase);
  match (sender, receiver, grid) {
    (Some(c), None, None) if crate::util::is_safe_token(&c, &['/']) => Ok(QueryKind::Sender(c)),
    (None, Some(c), None) if crate::util::is_safe_token(&c, &['/']) => Ok(QueryKind::Receiver(c)),
    (None, None, Some(g)) if ham_web_core::grid::lat_lon_from_grid(&g).is_some() => {
      Ok(QueryKind::Grid(g))
    }
    _ => bail!("invalid psk query"),
  }
}

/// 剥离 JSONP 包装（`cb({...})` → `{...}`）。
fn unwrap_jsonp(s: &str) -> &str {
  let s = s.trim();
  if let (Some(start), Some(end)) = (s.find('('), s.rfind(')'))
    && end > start
  {
    return &s[start + 1..end];
  }
  s
}

/// 拉取并解析 PSK Reporter。
fn fetch_and_parse(kind: &QueryKind) -> anyhow::Result<Vec<PskReport>> {
  let url = kind.url();
  let body = crate::util::get_text(&url, MAX_BODY, None).context("fetch pskreporter failed")?;
  parse_reports(kind, &body)
}

fn parse_reports(kind: &QueryKind, body: &str) -> anyhow::Result<Vec<PskReport>> {
  let json = unwrap_jsonp(body);
  let up: Upstream = serde_json::from_str(json).context("parse pskreporter failed")?;

  let mut reports: Vec<PskReport> = up
    .reception_reports
    .into_iter()
    .filter(|r| kind.has_counterpart(r))
    .map(|r| PskReport {
      sender: r.sender_callsign,
      receiver: r.receiver_callsign,
      freq_khz: r.frequency / 1000.0,
      band: ham_web_core::frequencies::band_of(r.frequency / 1_000_000.0).to_owned(),
      mode: r.mode,
      snr: r.snr,
      flow_start_seconds: r.flow_start_seconds,
      sender_locator: r.sender_locator,
      receiver_locator: r.receiver_locator,
    })
    .collect();
  reports.sort_by_key(|r| std::cmp::Reverse(r.flow_start_seconds));
  reports.truncate(100);
  Ok(reports)
}

/// 缓存。
#[derive(Default)]
pub struct Cache {
  inner: Mutex<HashMap<String, (Instant, Vec<PskReport>)>>,
  inflight: Inflight,
}

/// `GET /api/psk-reporter` 处理器。
pub async fn handler(Query(q): Query<PskQuery>, cache: Arc<Cache>) -> Response {
  let kind = match parse_query(&q) {
    Ok(k) => k,
    Err(_) => return (StatusCode::BAD_REQUEST, "invalid callsign").into_response(),
  };
  let key = kind.cache_key();

  loop {
    if let Some((t, r)) = cache.inner.lock().ok().and_then(|g| g.get(&key).cloned())
      && t.elapsed() < CACHE_TTL
    {
      return json(&r);
    }

    if let Some(_guard) = cache.inflight.acquire() {
      let fetched = tokio::task::spawn_blocking(move || fetch_and_parse(&kind)).await;

      return match fetched {
        Ok(Ok(r)) => {
          if let Ok(mut g) = cache.inner.lock() {
            crate::cache::evict_oldest(&mut *g, MAX_ENTRIES);
            g.insert(key, (Instant::now(), r.clone()));
          }
          json(&r)
        }
        Ok(Err(e)) => {
          error!("fetch pskreporter failed: {e:#}");
          (StatusCode::SERVICE_UNAVAILABLE, "psk reporter unavailable").into_response()
        }
        Err(e) => {
          error!("spawn_blocking failed: {e:#}");
          (StatusCode::SERVICE_UNAVAILABLE, "psk reporter unavailable").into_response()
        }
      };
    }

    cache.inflight.wait().await;
  }
}

fn json(r: &[PskReport]) -> Response {
  #[derive(Serialize)]
  struct Payload<'a> {
    reports: &'a [PskReport],
  }
  match serde_json::to_string(&Payload { reports: r }) {
    Ok(j) => ([(CONTENT_TYPE, "application/json")], j).into_response(),
    Err(_) => (StatusCode::INTERNAL_SERVER_ERROR, "serialize failed").into_response(),
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn unwraps_jsonp() {
    assert_eq!(unwrap_jsonp("cb({\"a\":1});"), "{\"a\":1}");
    assert_eq!(unwrap_jsonp("{\"a\":1}"), "{\"a\":1}");
  }

  #[test]
  fn parses_reports() {
    let j = r#"{"receptionReports":[{"receiverCallsign":"XX1XX","senderCallsign":"YY1YY","frequency":14074000,"mode":"FT8","sNR":-12,"flowStartSeconds":1670000000,"receiverLocator":"JN18eu"}]}"#;
    let reports = parse_reports(&QueryKind::Sender("YY1YY".into()), j).unwrap();
    assert_eq!(reports.len(), 1);
    assert_eq!(reports[0].mode, "FT8");
  }

  #[test]
  fn every_role_sends_contact_and_requests_only_reports() {
    for (kind, param) in [
      (QueryKind::Sender("BG7XYZ".into()), "senderCallsign=BG7XYZ"),
      (
        QueryKind::Receiver("BG7XYZ".into()),
        "receiverCallsign=BG7XYZ",
      ),
      (QueryKind::Grid("JN48".into()), "receiverLocator=JN48"),
    ] {
      assert!(
        kind
          .url()
          .ends_with(&format!("?{param}&appcontact=ham-exam-web&rronly=1"))
      );
    }
  }

  #[test]
  fn requires_unknown_callsigns_for_each_role() {
    let body = r#"cb({"receptionReports":[
      {"senderCallsign":"YY1YY","receiverCallsign":"XX1XX","flowStartSeconds":3},
      {"senderCallsign":"YY1YY","receiverCallsign":"  ","flowStartSeconds":2},
      {"receiverCallsign":"XX1XX","flowStartSeconds":1},
      {}
    ]});"#;
    let times = |kind| {
      parse_reports(&kind, body)
        .unwrap()
        .into_iter()
        .map(|r| r.flow_start_seconds)
        .collect::<Vec<_>>()
    };
    assert_eq!(times(QueryKind::Sender("YY1YY".into())), [3, 1]);
    assert_eq!(times(QueryKind::Receiver("XX1XX".into())), [3, 2]);
    assert_eq!(times(QueryKind::Grid("JN48".into())), [3]);
  }

  #[test]
  fn accepts_legacy_callsign_and_new_roles() {
    let sender = parse_query(&PskQuery {
      callsign: Some("bg7xyz".into()),
      receiver: None,
      grid: None,
    })
    .unwrap();
    assert_eq!(sender.cache_key(), "s:BG7XYZ");
    let receiver = parse_query(&PskQuery {
      callsign: None,
      receiver: Some("bg7xyz".into()),
      grid: None,
    })
    .unwrap();
    assert_eq!(receiver.cache_key(), "r:BG7XYZ");
    assert!(
      parse_query(&PskQuery {
        callsign: Some("A".into()),
        receiver: Some("B".into()),
        grid: None,
      })
      .is_err()
    );
  }
}
