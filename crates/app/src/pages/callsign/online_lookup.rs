//! 呼号查询的在线资料补全：现代风解码台与像素风查询区共用同一份状态。
//!
//! 结果按「发起查询的呼号」记账：输入框换到别的呼号后，旧结果与失败句立即不再显示；
//! 晚到的响应也不会覆盖当前呼号的查询结果。

use ham_web_core::logbook::StationInfo;
use leptos::prelude::*;
use leptos::task::spawn_local;

use crate::data;
use crate::i18n::t;
use crate::util::storage;

/// `/api/callsign` 返回的操作员公开资料。
#[derive(serde::Deserialize, Clone)]
pub(super) struct OnlineInfo {
  #[serde(default)]
  pub name: String,
  #[serde(default)]
  pub grid: String,
  #[serde(default)]
  pub qth: String,
  #[serde(default)]
  pub country: String,
  #[serde(default)]
  pub source: String,
}

/// 在线补全的状态与动作；字段都是可复制的信号，能直接在 `move` 闭包里使用。
#[derive(Clone, Copy)]
pub(super) struct OnlineLookup {
  /// 最近一次成功返回的资料（只在当前输入呼号等于查询目标时显示）。
  pub online: RwSignal<Option<OnlineInfo>>,
  /// 最近一次查询是否仍在途中。
  pub loading: RwSignal<bool>,
  /// 最近一次查询是否失败。
  pub failed: RwSignal<bool>,
  /// 最近一次查询的目标呼号（大写、去空白）。
  queried: RwSignal<Option<String>>,
  /// 请求序号：只有最后一次发起的查询能把结果写回。
  seq: RwSignal<u64>,
}

impl OnlineLookup {
  /// 当前查询呼号是否就是最近一次在线查询的目标。
  #[must_use]
  pub fn matches(&self, call: &str) -> bool {
    self.queried.with(|target| target.as_deref() == Some(call))
  }

  /// 对当前输入发一次在线查询，同时按最新台站信息刷新本台网格。
  pub fn query(self, input: RwSignal<String>, home_grid: RwSignal<String>) {
    let call = input.get().trim().to_ascii_uppercase();
    if call.len() < 3 {
      crate::ui::push_error(t("radio.enter-a-callsign-of"));
      return;
    }
    // 站信息页改完之后，本页不该继续用挂载时的旧网格算方位。
    home_grid.set(
      storage::get_json::<StationInfo>("station-info")
        .map(|station| station.gridsquare)
        .unwrap_or_default(),
    );
    let next = self.seq.get_untracked().wrapping_add(1);
    self.seq.set(next);
    self.queried.set(Some(call.clone()));
    self.loading.set(true);
    self.failed.set(false);
    self.online.set(None);
    spawn_local(async move {
      let url = format!(
        "/api/callsign?callsign={}",
        js_sys::encode_uri_component(&call)
      );
      let result = data::fetch_external_json::<OnlineInfo>(&url).await;
      if self.seq.get_untracked() != next {
        return;
      }
      match result {
        Ok(info) => self.online.set(Some(info)),
        Err(_) => self.failed.set(true),
      }
      self.loading.set(false);
    });
  }
}

/// 在组件体里挂一次：创建在线补全状态，并在带 `?call=` 打开时自动查询一次。
///
/// `untrack`：`query` 内部读 `input`，不隔离的话 Effect 会订阅它，
/// 之后每敲一个字符都会重新发一次 `/api/callsign`。
pub(super) fn use_online_lookup(
  input: RwSignal<String>,
  home_grid: RwSignal<String>,
) -> OnlineLookup {
  let lookup = OnlineLookup {
    online: RwSignal::new(None),
    loading: RwSignal::new(false),
    failed: RwSignal::new(false),
    queried: RwSignal::new(None),
    seq: RwSignal::new(0),
  };
  Effect::new(move |_| {
    if !input.get_untracked().trim().is_empty() {
      untrack(|| lookup.query(input, home_grid));
    }
  });
  lookup
}
