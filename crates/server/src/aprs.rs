//! APRS-IS 只读快照：短时接入过滤口，收集本台周边未压缩位置。
//!
//! 不爬 aprs.fi。压缩位置与 Mic-E 只计数，不猜坐标。

use std::sync::Arc;
use std::time::Duration;

use anyhow::Context;
use axum::extract::Query;
use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use ham_web_core::aprs_position::{self, Report};
use serde::{Deserialize, Serialize};
use tokio::io::{AsyncBufReadExt, AsyncRead, AsyncReadExt, AsyncWrite, AsyncWriteExt, BufReader};
use tokio::time::{Instant, timeout, timeout_at};

use crate::cache::KeyedJsonCache;

const HOST: &str = "rotate.aprs2.net:14580";
const SETUP_TIMEOUT: Duration = Duration::from_secs(5);
const READ_TIMEOUT: Duration = Duration::from_secs(4);
const CACHE_TTL: Duration = Duration::from_secs(30);
const MAX_ENTRIES: usize = 200;
const MAX_CONNECTIONS: usize = 4;
const MAX_LINE_BYTES: u64 = 1024;
const MAX_STATIONS: usize = 80;

#[derive(Deserialize)]
pub struct AprsQuery {
  lat: f64,
  lon: f64,
  range_km: Option<f64>,
}

#[derive(Serialize)]
struct Station {
  call: String,
  lat: f64,
  lon: f64,
}

#[derive(Serialize)]
struct Payload {
  source: &'static str,
  stations: Vec<Station>,
  skipped_compressed: usize,
  skipped_mice: usize,
}

fn parse_line(line: &[u8]) -> Option<(&str, Report)> {
  if line.starts_with(b"#") {
    return None;
  }
  let mut fields = line.splitn(2, |&b| b == b':');
  let head = std::str::from_utf8(fields.next()?).ok()?;
  let call = head.split_once('>')?.0.trim();
  if call.is_empty() {
    return None;
  }
  // 信息字段的注释和 Mic-E 可含任意字节，不能按 UTF-8 解整行。
  Some((call, aprs_position::classify(fields.next()?)))
}

async fn fetch_snapshot<S: AsyncRead + AsyncWrite + Unpin>(
  connect: impl Future<Output = std::io::Result<S>>,
  filter: &str,
  setup_timeout: Duration,
  read_timeout: Duration,
) -> anyhow::Result<Payload> {
  let mut stream = timeout(setup_timeout, connect)
    .await
    .context("APRS-IS connect timeout")?
    .context("connect APRS-IS failed")?;
  let login = format!("user HAMWEB pass -1 vers ham-exam-web 0.1 filter {filter}\r\n");
  timeout(setup_timeout, stream.write_all(login.as_bytes()))
    .await
    .context("APRS-IS login timeout")?
    .context("APRS-IS login failed")?;
  sample(stream, read_timeout).await
}

async fn sample(stream: impl AsyncRead + Unpin, duration: Duration) -> anyhow::Result<Payload> {
  let mut reader = BufReader::new(stream);
  let mut line = Vec::new();
  let mut stations = Vec::new();
  let mut skipped_compressed = 0;
  let mut skipped_mice = 0;
  let deadline = Instant::now() + duration;
  while stations.len() < MAX_STATIONS && Instant::now() < deadline {
    line.clear();
    let mut limited = (&mut reader).take(MAX_LINE_BYTES);
    let Ok(read) = timeout_at(deadline, limited.read_until(b'\n', &mut line)).await else {
      // 只有采样窗口自然到期才允许返回空快照；提前断流不能缓存成「附近无台站」。
      break;
    };
    anyhow::ensure!(read.context("read APRS-IS failed")? > 0, "APRS-IS EOF");
    anyhow::ensure!(line.pop() == Some(b'\n'), "incomplete APRS-IS line");
    if let Some((call, report)) = parse_line(line.strip_suffix(b"\r").unwrap_or(&line)) {
      match report {
        Report::Position(fix) => stations.push(Station {
          call: call.to_owned(),
          lat: fix.lat,
          lon: fix.lon,
        }),
        Report::Compressed => skipped_compressed += 1,
        Report::MicE => skipped_mice += 1,
        _ => {}
      }
    }
  }
  Ok(Payload {
    source: "APRS-IS",
    stations,
    skipped_compressed,
    skipped_mice,
  })
}

pub type Cache = KeyedJsonCache<MAX_ENTRIES, MAX_CONNECTIONS>;

/// `GET /api/aprs` 处理器。
pub async fn handler(Query(q): Query<AprsQuery>, cache: Arc<Cache>) -> Response {
  respond(q, &cache, |filter| async move {
    fetch_snapshot(
      tokio::net::TcpStream::connect(HOST),
      &filter,
      SETUP_TIMEOUT,
      READ_TIMEOUT,
    )
    .await
  })
  .await
}

async fn respond<F: Future<Output = anyhow::Result<Payload>> + Send + 'static>(
  q: AprsQuery,
  cache: &Arc<Cache>,
  fetch: impl FnOnce(String) -> F,
) -> Response {
  if !(-90.0..=90.0).contains(&q.lat) || !(-180.0..=180.0).contains(&q.lon) {
    return (StatusCode::BAD_REQUEST, "invalid lat/lon").into_response();
  }
  if q.range_km.is_some_and(|r| !r.is_finite()) {
    return (StatusCode::BAD_REQUEST, "invalid range").into_response();
  }
  let range = q.range_km.unwrap_or(50.0).clamp(5.0, 200.0);
  let key = format!("r/{:.2}/{:.2}/{range:.0}", q.lat, q.lon);
  cache
    .get(key.clone(), CACHE_TTL, fetch(key), "APRS unavailable")
    .await
}

#[cfg(test)]
mod tests {
  use std::sync::atomic::{AtomicUsize, Ordering};

  use tokio::io::{DuplexStream, duplex};

  use super::*;

  const SHORT: Duration = Duration::from_millis(15);
  const FRAME: &[u8] = b"BG7ABC-9>APRS,TCPIP*:!3900.00N/11600.00E>\xff\x80\r\n";

  fn query(lat: f64) -> AprsQuery {
    AprsQuery {
      lat,
      lon: 116.0,
      range_km: None,
    }
  }

  #[tokio::test]
  async fn accepts_binary_comments_and_counts_binary_frames_until_deadline() {
    let (stream, mut peer) = duplex(1024);
    peer.write_all(b"# banner\r\n").await.unwrap();
    peer.write_all(FRAME).await.unwrap();
    peer
      .write_all(b"ABC>APRS:`\xff\r\nABC>APRS:=/5L!!<*e7>7P[\r\n")
      .await
      .unwrap();
    peer.write_all(FRAME).await.unwrap();
    let payload = fetch_snapshot(async { Ok(stream) }, "r/39/116/50", SHORT, SHORT)
      .await
      .unwrap();
    assert_eq!(payload.stations.len(), 2);
    assert_eq!(payload.stations[1].call, "BG7ABC-9");
    assert_eq!((payload.skipped_mice, payload.skipped_compressed), (1, 1));
  }

  #[tokio::test]
  async fn times_out_connect_and_login_separately() {
    let connect = std::future::pending::<std::io::Result<DuplexStream>>();
    let error = fetch_snapshot(connect, "r/39/116/50", SHORT, SHORT)
      .await
      .err()
      .unwrap();
    assert_eq!(error.to_string(), "APRS-IS connect timeout");
    let (stream, _peer) = duplex(1);
    let error = fetch_snapshot(async { Ok(stream) }, "r/39/116/50", SHORT, SHORT)
      .await
      .err()
      .unwrap();
    assert_eq!(error.to_string(), "APRS-IS login timeout");
  }

  struct Broken;

  impl AsyncRead for Broken {
    fn poll_read(
      self: std::pin::Pin<&mut Self>,
      _: &mut std::task::Context<'_>,
      _: &mut tokio::io::ReadBuf<'_>,
    ) -> std::task::Poll<std::io::Result<()>> {
      std::task::Poll::Ready(Err(std::io::ErrorKind::ConnectionReset.into()))
    }
  }

  #[tokio::test]
  async fn shares_failures_but_caches_only_a_completed_window() {
    let cache = Arc::new(Cache::default());
    let calls = Arc::new(AtomicUsize::new(0));
    let request = |lat| {
      let calls = Arc::clone(&calls);
      respond(query(lat), &cache, move |filter| async move {
        assert_eq!(filter, "r/39.00/116.00/50");
        match calls.fetch_add(1, Ordering::SeqCst) {
          0 => sample(FRAME, READ_TIMEOUT).await,
          1 => sample(FRAME.chain(Broken), READ_TIMEOUT).await,
          _ => {
            let (stream, _peer) = duplex(64);
            sample(stream, SHORT).await
          }
        }
      })
    };
    let (a, b) = tokio::join!(request(39.0), request(39.001));
    assert_eq!(a.status(), StatusCode::SERVICE_UNAVAILABLE);
    assert_eq!(b.status(), StatusCode::SERVICE_UNAVAILABLE);
    assert_eq!(calls.load(Ordering::SeqCst), 1);
    assert_eq!(
      request(39.0).await.status(),
      StatusCode::SERVICE_UNAVAILABLE
    );
    assert_eq!(request(39.0).await.status(), StatusCode::OK);
    assert_eq!(request(39.0).await.status(), StatusCode::OK);
    assert_eq!(calls.load(Ordering::SeqCst), 3);
  }

  #[tokio::test]
  async fn distinct_filters_run_in_parallel_up_to_the_connection_limit() {
    let cache = Arc::new(Cache::default());
    let gate = Arc::new(tokio::sync::Semaphore::new(0));
    let calls = Arc::new(AtomicUsize::new(0));
    let mut tasks = tokio::task::JoinSet::new();
    for i in 0..=MAX_CONNECTIONS {
      let cache = Arc::clone(&cache);
      let gate = Arc::clone(&gate);
      let calls = Arc::clone(&calls);
      tasks.spawn(async move {
        respond(query(i as f64), &cache, move |_| async move {
          calls.fetch_add(1, Ordering::SeqCst);
          let _permit = gate.acquire().await?;
          sample(tokio::io::empty(), Duration::ZERO).await
        })
        .await
      });
    }
    timeout(Duration::from_secs(2), async {
      while calls.load(Ordering::SeqCst) < MAX_CONNECTIONS {
        tokio::task::yield_now().await;
      }
      tokio::task::yield_now().await;
      assert_eq!(calls.load(Ordering::SeqCst), MAX_CONNECTIONS);
      gate.add_permits(1);
      while let Some(response) = tasks.join_next().await {
        assert_eq!(response.unwrap().status(), StatusCode::OK);
      }
    })
    .await
    .unwrap();
    assert_eq!(calls.load(Ordering::SeqCst), MAX_CONNECTIONS + 1);
  }

  #[test]
  fn parses_uncompressed_position_line() {
    let (call, report) = parse_line(b"BG7ABC-9>APRS,TCPIP*:!3900.00N/11600.00E>car").unwrap();
    assert_eq!(call, "BG7ABC-9");
    match report {
      Report::Position(fix) => {
        assert!((fix.lat - 39.0).abs() < 0.01);
        assert!((fix.lon - 116.0).abs() < 0.01);
      }
      other => panic!("expected position, got {other:?}"),
    }
  }
}
