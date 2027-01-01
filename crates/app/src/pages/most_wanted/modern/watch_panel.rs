//! 02 猎取清单面板：搜索 + 20 格进度（手动 / 日志分计）+ 三档分组 + 空态。
//!
//! 勾选状态 = 手动勾选 ∪ 通联日志识别；手动勾选写入 `localStorage dxcc_wanted_done`，
//! 日志识别在进入页面时读一次 `logbook` 的呼号前缀快照。搜索走防抖副本，只过滤行，
//! 不改勾选、不写 URL。

use std::collections::HashSet;

use ham_web_core::most_wanted::{
  WANTED_ENTITIES, WANTED_LEVELS, wanted_entity_count, wanted_prefix, wanted_totals,
};
use leptos::prelude::*;

use super::labels::{empty_text, pad2, progress_value_text, search_hint_text, watch_meta_text};
use super::progress_cells::RareProgressCells;
use super::watch_group::RareWatchGroup;
use super::watch_state::{WatchState, entity_matches};
use crate::debounced::{SEARCH_DEBOUNCE, use_debounced};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::pages::log::use_log_store;
use crate::ui::{ControlSize, Field, Input, InputType, TextValue};
use crate::util::storage;

/// 手动勾选的本地存档键（前缀字符串数组）。
pub(super) const STORAGE_KEY: &str = "dxcc_wanted_done";

#[component]
pub(super) fn RareWatchPanel() -> impl IntoView {
  let manual: RwSignal<Vec<String>> =
    RwSignal::new(storage::get_json(STORAGE_KEY).unwrap_or_default());
  // 一次读取日志并借用 entries，不克隆整本 logbook；页面停留期间只作快照。
  let logged: RwSignal<HashSet<String>> =
    RwSignal::new(use_log_store().logbook.with_untracked(|logbook| {
      logbook
        .entries
        .iter()
        .filter_map(|entry| wanted_prefix(&entry.callsign).map(str::to_owned))
        .collect()
    }));
  let query = RwSignal::new(String::new());
  let settled = use_debounced(query, SEARCH_DEBOUNCE);
  let state = WatchState {
    manual,
    logged,
    settled,
  };

  let totals =
    Memo::new(move |_| manual.with(|manual| logged.with(|logged| wanted_totals(manual, logged))));
  let matched = Memo::new(move |_| {
    let q = settled.get();
    let trimmed = q.trim();
    if trimmed.is_empty() {
      return wanted_entity_count();
    }
    WANTED_ENTITIES
      .iter()
      .filter(|(prefix, name, _)| entity_matches(prefix, name, trimmed))
      .count()
  });

  view! {
    <ModernPanel
      title_tag=PanelTitleTag::H2
      title_id="md-rare-watch-title"
      aria_labelledby="md-rare-watch-title"
      id="md-rare-watch"
      class="md-rare-watch"
      title=TextValue::i18n("knowledge.rare-watch-title")
      meta=TextValue::from(Signal::derive(watch_meta_text))
    >
      <p class="md-rare-panel-intro">{move || t("knowledge.rare-watch-intro")}</p>
      <div class="md-rare-watch-toolbar">
        <div class="md-rare-search">
          <Field
            label=TextValue::i18n("knowledge.rare-search-label")
            r#for=String::from("md-rare-q")
          >
            <Input
              id=String::from("md-rare-q")
              value=query
              on_change=Callback::new(move |value: String| query.set(value))
              kind=InputType::Search
              size=ControlSize::Sm
              class="md-rare-search-input"
              placeholder=Signal::derive(move || t("log.search-prefix-or-entity"))
              aria_label=Signal::derive(move || t("knowledge.rare-search-label"))
              autocomplete=String::from("off")
              clearable=true
            />
          </Field>
          <span class="md-rare-search-hint md-mono">
            {move || search_hint_text(matched.get())}
          </span>
        </div>
        <div class="md-rare-progress">
          <div class="md-rare-progress-head">
            <span>{move || t("log.worked")}</span>
            <b class="md-mono">{move || progress_value_text(totals.get().done)}</b>
          </div>
          <RareProgressCells
            done=Signal::derive(move || totals.get().done)
            total=wanted_entity_count()
          />
          <div class="md-rare-progress-sub">
            <span>
              {move || t("knowledge.rare-progress-manual")}
              {" "}
              <b class="md-mono">{move || pad2(totals.get().manual)}</b>
            </span>
            <span>
              {move || t("radio.log")}
              {" "}
              <b class="md-mono">{move || pad2(totals.get().from_log)}</b>
            </span>
          </div>
        </div>
      </div>
      {move || {
        if matched.get() == 0 {
          let query_text = settled.with(|q| q.trim().to_owned());
          return view! {
            <div class="md-rare-empty" role="status">
              <span class="md-rare-empty-query md-mono">
                {format!("{query_text} · 0 / {}", wanted_entity_count())}
              </span>
              <p>{move || empty_text()}</p>
            </div>
          }
            .into_any();
        }
        view! {
          <div class="md-rare-groups">
            {(0..WANTED_LEVELS.len())
              .map(|level_index| {
                view! { <RareWatchGroup level_index=level_index state=state /> }
              })
              .collect_view()}
          </div>
        }
        .into_any()
      }}
      <ModernPanelFoot>
        <span class="md-rare-foot-line">
          {move || t("knowledge.rare-watch-foot-1")}
        </span>
        <span class="md-rare-foot-line">
          {move || t("knowledge.rare-watch-foot-2")}
        </span>
      </ModernPanelFoot>
    </ModernPanel>
  }
}
