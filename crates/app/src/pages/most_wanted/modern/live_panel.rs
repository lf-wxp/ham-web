//! 01 实时稀有榜面板：来源状态条 + 图例 + 两列名次台（1–15 / 16–30，按返回条数分半）。
//!
//! 只有这一块发远端请求：进入页面时取一次 Club Log 的全球最稀有榜（名次 + ADIF 编号，
//! 最多 `MOST_WANTED_TOP_N` 条）；加载 / 失败 / 空各有独立文案，失败时指向下方猎取清单。
//! 名次是 Club Log 的全球需求序，不映射实体名，也不与下方清单按名次对齐。

use ham_web_core::most_wanted::{MOST_WANTED_TOP_N, live_column_split};
use leptos::prelude::*;
use leptos::task::spawn_local;
use serde::Deserialize;

use super::labels::{live_foot_2_text, live_grid_aria_text, live_meta_text};
use super::live_row::RareLiveRow;
use crate::data;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

/// 实时榜条目（`/api/most-wanted` 的 `entries[]`）。
#[derive(Deserialize, Clone, Copy)]
struct WantedEntry {
  rank: u32,
  adif: u32,
}

#[derive(Deserialize)]
struct WantedPayload {
  entries: Vec<WantedEntry>,
}

#[component]
pub(super) fn RareLivePanel() -> impl IntoView {
  let entries = RwSignal::new(Vec::<WantedEntry>::new());
  let loading = RwSignal::new(true);
  let failed = RwSignal::new(false);

  spawn_local(async move {
    match data::fetch_external_json::<WantedPayload>("/api/most-wanted").await {
      Ok(payload) => {
        let _ = entries.try_set(payload.entries);
      }
      Err(_) => {
        let _ = failed.try_set(true);
      }
    }
    let _ = loading.try_set(false);
  });

  let state = move || {
    if loading.get() {
      "loading"
    } else if failed.get() || entries.with(|list| list.is_empty()) {
      "fail"
    } else {
      "ready"
    }
  };
  let state_text = move || match state() {
    "loading" => t("knowledge.rare-live-state-loading"),
    "ready" => t("knowledge.rare-live-state-ready"),
    _ => t("learning.unavailable"),
  };
  let count_text = move || {
    if state() == "ready" {
      format!("{} / {}", entries.with(Vec::len), MOST_WANTED_TOP_N)
    } else {
      format!("— / {MOST_WANTED_TOP_N}")
    }
  };

  view! {
    <ModernPanel
      title_tag=PanelTitleTag::H2
      title_id="md-rare-live-title"
      aria_labelledby="md-rare-live-title"
      id="md-rare-live"
      class="md-rare-live-panel"
      title=TextValue::i18n("knowledge.rare-live-title")
      meta=TextValue::from(Signal::derive(live_meta_text))
    >
      <p class="md-rare-panel-intro">{move || t("knowledge.rare-live-intro")}</p>
      <div class="md-rare-live-status" data-state=state>
        <span
          class="md-rare-live-lamp"
          data-on=move || (state() == "ready").then_some("1")
          aria-hidden="true"
        ></span>
        <span class="md-rare-live-state md-mono" role="status" aria-live="polite">
          {state_text}
        </span>
        <span class="md-rare-live-count md-mono">{count_text}</span>
        <span class="md-rare-live-source md-mono">
          {move || t("knowledge.rare-live-source")}
        </span>
      </div>
      <div class="md-rare-live-legend">
        <span class="md-mono">"RANK"</span>
        <span class="md-mono">{move || t("knowledge.rare-live-legend-adif")}</span>
        <span class="md-mono md-rare-live-legend-bar">
          {move || t("knowledge.rare-live-legend-bar")}
        </span>
      </div>
      {move || {
        if loading.get() {
          return view! {
            <div class="md-rare-live-loading" aria-busy="true">
              <div class="md-rare-live-skel" aria-hidden="true">
                <i></i>
                <i></i>
                <i></i>
              </div>
              <p>{move || t("log.fetching-the-live-list")}</p>
            </div>
          }
            .into_any();
        }
        if failed.get() || entries.with(|list| list.is_empty()) {
          return view! {
            <div class="md-rare-live-fallback">
              <p>{move || t("log.the-live-list-is")}</p>
              <a class="md-link md-rare-live-fallback-link" href="#md-rare-watch">
                {move || t("knowledge.rare-live-fallback-link")}
              </a>
            </div>
          }
            .into_any();
        }
        view! {
          {entries
            .with(|list| {
              let split = live_column_split(list.len());
              let left = list
                .get(..split)
                .unwrap_or(&[])
                .iter()
                .map(|entry| view! { <RareLiveRow rank=entry.rank adif=entry.adif /> })
                .collect_view();
              let right = list
                .get(split..)
                .unwrap_or(&[])
                .iter()
                .map(|entry| view! { <RareLiveRow rank=entry.rank adif=entry.adif /> })
                .collect_view();
              let count = list.len();
              view! {
                <div
                  class="md-rare-live-grid"
                  role="list"
                  aria-label=move || live_grid_aria_text(count)
                >
                  <div class="md-rare-live-col" role="presentation">{left}</div>
                  <div class="md-rare-live-col" role="presentation">{right}</div>
                </div>
              }
            })}
        }
        .into_any()
      }}
      <ModernPanelFoot>
        <span class="md-rare-foot-line">{move || t("log.data-from-club-log")}</span>
        <span class="md-rare-foot-line">{move || live_foot_2_text()}</span>
      </ModernPanelFoot>
    </ModernPanel>
  }
}
