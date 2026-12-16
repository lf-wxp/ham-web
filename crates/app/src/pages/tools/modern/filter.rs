//! 计算台目录 / 全图的筛选状态。
//!
//! 目录行与全图格子共用同一份 `visible`：搜索按「工具名 + 组名」匹配，命中组名时整组保留；
//! 分组胶囊只留该组。输入框走防抖副本（`use_debounced`），输入框绑 `query` 字立刻上屏，
//! 重算只跟着停手后的 `applied` 走。筛选只改变可见性，不改当前工位；只有点具体分组时，
//! 当前工位不在组内才切到该组第一项。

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
  /// 防抖后的查询副本；`clear` 时与 `query` 一起写，立即恢复全部。
  pub applied: RwSignal<String>,
  /// 当前分组：`None` 为「全部」。
  pub group: RwSignal<Option<&'static str>>,
  /// 可见计算器总数（目录计数、全图命中与空态共用）。
  pub hit: Memo<usize>,
  /// 第 06 组「专用工作台」是否可见：搜索或分组筛选时收起。
  pub c2_visible: Memo<bool>,
  /// 可见分组与组内可见行。
  pub visible: Memo<Vec<VisibleGroup>>,
}

impl ToolFilter {
  /// 清空搜索与分组。
  pub(super) fn clear(self) {
    self.query.set(String::new());
    self.applied.set(String::new());
    self.group.set(None);
  }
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

/// 某一组当前是否有可见行（用于隐藏整组块）。
pub(super) fn group_visible(filter: ToolFilter, group_id: &'static str) -> Signal<bool> {
  Signal::derive(move || {
    filter
      .visible
      .with(|gs| gs.iter().any(|(g, _)| g.id == group_id))
  })
}

/// 某一行当前是否可见（用于 `hidden` 属性；不重建行，焦点与悬停状态不丢）。
pub(super) fn row_visible(
  filter: ToolFilter,
  group_id: &'static str,
  id: &'static str,
) -> Signal<bool> {
  Signal::derive(move || {
    filter.visible.with(|gs| {
      gs.iter()
        .any(|(g, rows)| g.id == group_id && rows.iter().any(|(row_id, _)| *row_id == id))
    })
  })
}

/// 点分组胶囊：写入选中的组；当前工位不在该组时切到组内第 1 项。
pub(super) fn select_group(
  filter: ToolFilter,
  active: RwSignal<&'static str>,
  next: Option<&'static str>,
) {
  filter.group.set(next);
  let Some(group_id) = next else {
    return;
  };
  let Some(group) = TOOL_GROUPS.iter().find(|g| g.id == group_id) else {
    return;
  };
  let current = active.get_untracked();
  if !group.tools.contains(&current)
    && let Some(first) = group.tools.first()
  {
    active.set(*first);
  }
}

/// 小写化后的可搜索文本。只随语言 / 词典变，不随每次查询重算。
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
pub(super) fn use_tool_filter() -> ToolFilter {
  let query = RwSignal::new(String::new());
  let applied = use_debounced(query, SEARCH_DEBOUNCE);
  let group = RwSignal::new(None::<&'static str>);
  let needle = Memo::new(move |_| applied.with(|q| q.trim().to_lowercase()));
  let haystack = Memo::new(move |_| build_haystack());
  let c2_visible = Memo::new(move |_| group.get().is_none() && needle.with(String::is_empty));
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
  let hit = Memo::new(move |_| visible.with(|gs| gs.iter().map(|(_, rows)| rows.len()).sum()));
  ToolFilter {
    query,
    applied,
    group,
    hit,
    c2_visible,
    visible,
  }
}
