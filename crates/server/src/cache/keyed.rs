//! 按查询键合并并发回源。失败只广播给本轮等待者，不占用成功缓存的 TTL。

use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use axum::body::Bytes;
use axum::http::StatusCode;
use axum::http::header::CONTENT_TYPE;
use axum::response::{IntoResponse, Response};
use serde::Serialize;
use tokio::sync::{Semaphore, watch};

use super::{evict_oldest, json_err};

type Outcome = Result<Bytes, StatusCode>;

#[derive(Default)]
struct State {
  ready: HashMap<String, (Instant, Bytes)>,
  pending: HashMap<String, watch::Receiver<Option<Outcome>>>,
}

pub struct KeyedJsonCache<const CAPACITY: usize, const PARALLEL: usize> {
  state: Mutex<State>,
  slots: Semaphore,
}

impl<const CAPACITY: usize, const PARALLEL: usize> Default for KeyedJsonCache<CAPACITY, PARALLEL> {
  fn default() -> Self {
    Self {
      state: Mutex::default(),
      slots: Semaphore::new(PARALLEL),
    }
  }
}

impl<const CAPACITY: usize, const PARALLEL: usize> KeyedJsonCache<CAPACITY, PARALLEL> {
  pub async fn get<T: Serialize>(
    self: &Arc<Self>,
    key: String,
    ttl: Duration,
    fetch: impl Future<Output = anyhow::Result<T>> + Send + 'static,
    unavailable: &'static str,
  ) -> Response {
    let mut rx = {
      let Ok(mut state) = self.state.lock() else {
        return json_err(StatusCode::SERVICE_UNAVAILABLE, unavailable);
      };
      if let Some((at, body)) = state.ready.get(&key)
        && at.elapsed() < ttl
      {
        return json(body.clone());
      }
      // 回源任务若异常退出，发送端已关闭，不能让这个键永久占住队列。
      state.pending.retain(|_, rx| rx.has_changed().is_ok());
      if let Some(rx) = state.pending.get(&key) {
        rx.clone()
      } else {
        // 等待槽位的不同键也有上限。同键先订阅，不会各自排队。
        if state.pending.len() >= CAPACITY {
          return json_err(StatusCode::SERVICE_UNAVAILABLE, unavailable);
        }
        let (tx, rx) = watch::channel(None);
        state.pending.insert(key.clone(), rx.clone());
        let cache = Arc::clone(self);
        // 即使首个客户端断开，仍由同一任务等到阻塞式上游调用真正结束。
        tokio::spawn(async move {
          let Ok(_slot) = cache.slots.acquire().await else {
            return;
          };
          let result = match fetch.await {
            Ok(payload) => serde_json::to_vec(&payload).map(Bytes::from).map_err(|e| {
              tracing::error!("serialize payload failed: {e:#}");
              StatusCode::INTERNAL_SERVER_ERROR
            }),
            Err(e) => {
              tracing::error!("{unavailable}: {e:#}");
              Err(StatusCode::SERVICE_UNAVAILABLE)
            }
          };
          if let Ok(mut state) = cache.state.lock() {
            state.pending.remove(&key);
            if let Ok(body) = &result {
              state.ready.remove(&key);
              evict_oldest(&mut state.ready, CAPACITY);
              state.ready.insert(key, (Instant::now(), body.clone()));
            }
            let _ = tx.send(Some(result));
          }
        });
        rx
      }
    };
    let _ = rx.changed().await;
    match rx.borrow().clone() {
      Some(Ok(body)) => json(body),
      Some(Err(StatusCode::INTERNAL_SERVER_ERROR)) => {
        json_err(StatusCode::INTERNAL_SERVER_ERROR, "serialize failed")
      }
      _ => json_err(StatusCode::SERVICE_UNAVAILABLE, unavailable),
    }
  }
}

fn json(body: Bytes) -> Response {
  ([(CONTENT_TYPE, "application/json")], body).into_response()
}
