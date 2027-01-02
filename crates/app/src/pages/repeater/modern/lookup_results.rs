//! 03 的结果区：失败 / 无数据空态、筛选 0 条提示、桌面 8 列表格与窄屏条目卡片二选一。
//!
//! 只建一套结果视图：`≥900px` 挂表格、`<900px` 挂条目卡片（`use_media_query`），
//! 不在 DOM 里同时留两份。结果行按「筛选后下标 + 呼号 + 频率」键控，并随筛选结果用
//! `grow_cap_per_filter` 分批补齐（首帧 40 行，之后每帧 80 行直到补满）。
//! 行数据在 Memo 里以 `Arc` 共享，逐帧补齐与 `<For>` 刷新只克隆引用。

use std::sync::Arc;

use leptos::prelude::*;

use super::result_cards::RptResultCards;
use super::result_table::RptResultTable;
use crate::components::common::EmptyState;
use crate::i18n::t;
use crate::pages::repeater::lookup::{Repeater, RepeaterLookupState, ResultRow};

/// 首帧先建的行数（典型国家结果只有几条，一次就全显示）。
const FIRST_BATCH: usize = 40;
/// 之后每帧补齐的行数（服务端单次最多 500 条）。
const BATCH: usize = 80;

#[component]
pub(super) fn RptLookupResults(
  state: RepeaterLookupState,
  query: RwSignal<String>,
) -> impl IntoView {
  // `query` 是筛选词的防抖副本：重算只跟停手后的值走。
  let filtered: Memo<Option<(String, Vec<Arc<Repeater>>)>> = Memo::new(move |_| {
    state
      .filtered_with(&query.get())
      .map(|(country, list)| (country, list.into_iter().map(Arc::new).collect()))
  });
  let total = Memo::new(move |_| filtered.with(|f| f.as_ref().map_or(0, |(_, list)| list.len())));
  let cap = RwSignal::new(FIRST_BATCH);
  crate::after_paint::grow_cap_per_filter(cap, BATCH, FIRST_BATCH, total);
  let shown = Signal::derive(move || {
    let limit = cap.get();
    filtered.with(|f| {
      f.as_ref().map_or_else(Vec::new, |(_, list)| {
        list
          .iter()
          .take(limit)
          .enumerate()
          .map(|(index, repeater)| ResultRow {
            index,
            repeater: Arc::clone(repeater),
          })
          .collect()
      })
    })
  });
  let wide = crate::media::use_media_query("(min-width: 900px)");

  view! {
    <div class="md-rpt-results">
      {move || {
        let failed = state.failed.get();
        let has_payload = state.payload.with(Option::is_some);
        // 失败与「该地区暂无数据」（查询成功但没有中继台）都给固定空态文案；
        // 只有原结果非空、被筛选词筛空时才写「没有匹配的呼号或城市」。
        let no_data = has_payload
          && state
            .payload
            .with(|p| p.as_ref().is_some_and(|p| p.results.is_empty()));
        if failed || no_data {
          return Some(
            view! {
              <EmptyState
                plain=true
                title=Signal::derive(move || t("radio.lookup-failed-or-no"))
              />
            }
              .into_any(),
          );
        }
        if !has_payload {
          return None;
        }
        if total.get() == 0 {
          return Some(
            view! { <p class="md-rpt-no-match">{move || t("knowledge.rpt-no-match")}</p> }
              .into_any(),
          );
        }
        Some(if wide.get() {
          view! {
            <RptResultTable rows=shown horizon_target=state.horizon_target />
          }
            .into_any()
        } else {
          view! {
            <RptResultCards rows=shown horizon_target=state.horizon_target />
          }
            .into_any()
        })
      }}
    </div>
  }
}
