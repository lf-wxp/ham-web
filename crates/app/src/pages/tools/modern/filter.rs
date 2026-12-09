//! 工具索引的筛选状态（桌面通栏索引表与窄屏抽屉各一份）。
//!
//! 两处筛选行为必须一致：按组名或工具名匹配；命中组名时保留整组。这里只做纯状态，
//! 视图分别在 `overview_panel`（桌面表）与 `index_panel`（抽屉列表）里。
//!
//! 搜索框走防抖副本（`use_debounced`）：输入框绑 `query`、字立刻上屏，筛选只跟着停手后的
//! 副本算 —— 否则每敲一个字，两份目录（桌面 + 抽屉）都要按 66 项重算再重排一遍。

use std::collections::HashMap;

use leptos::prelude::*;

use super::super::tool_groups::{TOOL_GROUPS, ToolGroup, key_of};
use crate::debounced::{SEARCH_DEBOUNCE, use_debounced};
use crate::i18n::t;

/// 一个分组在当前筛选下的可见行（tool id, 标题词条 key）。
pub(super) type VisibleGroup = (ToolGroup, Vec<(&'static str, &'static str)>);

/// 一份筛选状态。
#[derive(Clone, Copy)]
pub(super) struct ToolFilter {
  /// 输入框绑这个（字立刻上屏）；筛选不直接读它。
  pub query: RwSignal<String>,
  pub group: RwSignal<Option<&'static str>>,
  /// 防抖后的查询是否非空（代表工具一列「显示命中项」还是「显示固定代表」由它决定）。
  pub searching: Memo<bool>,
  /// 可见分组与组内可见行；没有命中的组不出现。
  pub visible: Memo<Vec<VisibleGroup>>,
}

/// 某一组当前可见的行（组被筛掉时为空）。
pub(super) fn rows_of(
  groups: Signal<Vec<VisibleGroup>>,
  group_id: &'static str,
) -> Vec<(&'static str, &'static str)> {
  groups.with(|gs| {
    gs.iter()
      .find(|(g, _)| g.id == group_id)
      .map(|(_, rows)| rows.clone())
      .unwrap_or_default()
  })
}

/// 小写化后的可搜索文本。只随语言 / 词典变，不随每次查询重算（66 条标题 × 每次按键太浪费）。
#[derive(PartialEq)]
struct Haystack {
  /// 与 [`TOOL_GROUPS`] 同序。
  groups: Vec<String>,
  tools: HashMap<&'static str, String>,
}

fn build_haystack() -> Haystack {
  Haystack {
    groups: TOOL_GROUPS
      .iter()
      .map(|g| t(g.name).to_lowercase())
      .collect(),
    tools: TOOL_GROUPS
      .iter()
      .flat_map(|g| g.tools.iter().copied())
      .map(|id| {
        (
          id,
          crate::data::core_text_tracked(key_of(id)).to_lowercase(),
        )
      })
      .collect(),
  }
}

/// 新建一份筛选状态。必须在组件体里调用（防抖要挂 `Effect` 与 `on_cleanup`）。
/// `t` / `core_text_tracked` 都在 `Memo` 里调用，切语言后会重算。
pub(super) fn use_tool_filter() -> ToolFilter {
  let query = RwSignal::new(String::new());
  let group = RwSignal::new(None::<&'static str>);
  let applied = use_debounced(query, SEARCH_DEBOUNCE);
  let needle = Memo::new(move |_| applied.with(|q| q.trim().to_lowercase()));
  let searching = Memo::new(move |_| !needle.with(String::is_empty));
  let haystack = Memo::new(move |_| build_haystack());
  let visible = Memo::new(move |_| {
    let selected = group.get();
    needle.with(|needle| {
      haystack.with(|hay| {
        let mut out: Vec<VisibleGroup> = Vec::new();
        for (index, g) in TOOL_GROUPS.iter().copied().enumerate() {
          if selected.is_some_and(|id| id != g.id) {
            continue;
          }
          let group_hit = !needle.is_empty() && hay.groups[index].contains(needle.as_str());
          let rows: Vec<(&'static str, &'static str)> = g
            .tools
            .iter()
            .filter(|id| {
              needle.is_empty()
                || group_hit
                || hay
                  .tools
                  .get(*id)
                  .is_some_and(|text| text.contains(needle.as_str()))
            })
            .map(|id| (*id, key_of(id)))
            .collect();
          if !rows.is_empty() {
            out.push((g, rows));
          }
        }
        out
      })
    })
  });
  ToolFilter {
    query,
    group,
    searching,
    visible,
  }
}
