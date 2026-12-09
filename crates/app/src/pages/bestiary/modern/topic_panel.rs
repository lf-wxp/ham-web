//! 左栏「专题筛选 / TOPICS」面板：桌面行式（数量 + 占比条），窄屏横滚胶囊。
//!
//! 同一份数据两种形态，按挂载时的宽度只建一种（两份都建会让同一专题名在 DOM 里
//! 出现两次，按文字定位的用例会撞上严格模式）。点行 / 点胶囊都走
//! `BestiaryState::select_topic`：写入专题的同时把两种分页复位到第一页。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::{FilterRow, ModernFilterRows, ModernPanel};
use crate::ui::{Chip, ChipGroup};

use super::super::bestiary_state::{BestiaryState, topic_text};

/// 专题筛选面板。
#[component]
pub(super) fn TopicPanel(state: BestiaryState) -> impl IntoView {
  // 桌面行式 / 窄屏胶囊只在挂载时二选一：跨 1024 缩放后仍可用（行式在任何宽度都能点），
  // 重进页面时才换成另一种形态。
  let wide = crate::media::use_media_query(crate::media::LG_UP).get_untracked();
  let topics = state.topics.clone();
  let alive = state.alive;

  let filter_body = if wide {
    // 行集合只在计数 / 选中 / 语言变了才重算；`ModernFilterRows` 每行从当前行读值。
    // 只有行式才需要它：窄屏的胶囊直接读 `topics`，不建这份 Memo。
    let rows = Memo::new({
      let state = state.clone();
      move |_| {
        let active = state.filter.get();
        let mut rows = Vec::with_capacity(state.topics.len() + 1);
        rows.push(FilterRow {
          key: String::new(),
          name: t("rpg.topic-all"),
          count: state.alive,
          // 「全部专题」是总量，不画占比条（总量不是分布）。
          meter: false,
          active: active.is_empty(),
        });
        rows.extend(state.topics.iter().map(|&(key, name, n)| FilterRow {
          key: key.to_owned(),
          name: topic_text(key, name),
          count: n,
          meter: true,
          active: active == key,
        }));
        rows
      }
    });
    let select = {
      let state = state.clone();
      Callback::new(move |key: String| state.select_topic(key))
    };
    view! {
      <ModernFilterRows
        rows=rows
        on_select=select
        aria_label=Signal::derive(|| t("rpg.filter-topic"))
      />
    }
    .into_any()
  } else {
    let select = {
      let state = state.clone();
      Callback::new(move |key: String| state.select_topic(key))
    };
    view! {
      <ChipGroup
        value=state.filter
        on_change=select
        aria_label=Signal::derive(|| t("rpg.filter-topic"))
        class="md-dex-topic-chips"
      >
        <Chip value="" count=Signal::stored(alive) sm=true>
          {move || t("rpg.topic-all")}
        </Chip>
        {topics
          .iter()
          .map(|&(key, name, n)| {
            view! {
              <Chip value=key count=Signal::stored(n) sm=true>
                {move || topic_text(key, name)}
              </Chip>
            }
          })
          .collect_view()}
      </ChipGroup>
    }
    .into_any()
  };

  view! {
    <ModernPanel
      title=Signal::derive(|| t("rpg.dex-topics"))
      meta=Signal::derive(|| t("rpg.dex-topics-meta"))
    >
      {filter_body}
    </ModernPanel>
  }
}
