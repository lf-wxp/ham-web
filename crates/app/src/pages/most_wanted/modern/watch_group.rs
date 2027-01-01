//! 猎取清单一档分组：组头（三格热度 + 档名 + 组计数 + 已通联 / 组内总数）+ 组内行。
//!
//! 组内顺序照 `WANTED_ENTITIES` 原序；搜索只过滤行，组头计数与进度不受影响。
//! 行按防抖后的搜索词筛选（前缀 / 实体名，含译文，不区分大小写），组内无命中时只留组头。

use ham_web_core::most_wanted::{WANTED_ENTITIES, WANTED_LEVELS, wanted_level_count};
use leptos::prelude::*;

use super::labels::pad2;
use super::meter::RareMeter;
use super::watch_row::RareWatchRow;
use super::watch_state::{WatchState, entity_matches};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn RareWatchGroup(level_index: usize, state: WatchState) -> impl IntoView {
  let level = WANTED_LEVELS
    .get(level_index)
    .copied()
    .unwrap_or(WANTED_LEVELS[0]);
  let label = level.label;
  let total = wanted_level_count(label);
  let gid = format!("md-rare-group-{}", level.meter);

  let done_in_group = move || {
    state.manual.with(|manual| {
      state.logged.with(|logged| {
        WANTED_ENTITIES
          .iter()
          .filter(|(_, _, lv)| *lv == label)
          .filter(|(prefix, _, _)| manual.iter().any(|p| p == prefix) || logged.contains(*prefix))
          .count()
      })
    })
  };

  let rows = move || {
    let query = state.settled.get();
    let trimmed = query.trim();
    let filtered: Vec<usize> = WANTED_ENTITIES
      .iter()
      .enumerate()
      .filter(|(_, (_, _, lv))| *lv == label)
      .filter(|(_, (prefix, name, _))| entity_matches(prefix, name, trimmed))
      .map(|(index, _)| index)
      .collect();
    filtered
      .into_iter()
      .map(|index| view! { <RareWatchRow index=index state=state /> })
      .collect_view()
  };

  view! {
    <div class="md-rare-group" data-tone=level.tone>
      <div class="md-rare-group-head">
        <RareMeter meter=level.meter />
        <h3 id=gid.clone()>{move || kt_tracked(label)}</h3>
        <span class="md-rare-group-count md-mono">{pad2(total)}</span>
        <span class="md-rare-group-done">
          {move || t("log.worked")}
          {" "}
          <b class="md-mono">{move || format!("{} / {}", pad2(done_in_group()), pad2(total))}</b>
        </span>
      </div>
      <div class="md-rare-rows" role="group" aria-labelledby=gid>
        {rows}
      </div>
    </div>
  }
}
