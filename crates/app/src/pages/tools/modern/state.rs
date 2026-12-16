//! 计算台页的共享状态：当前工位、目录筛选、窄屏目录展开态与全图折叠态。

use leptos::prelude::*;

use super::super::tool_groups::PAGE_ORDER;
use super::filter::{ToolFilter, use_tool_filter};

/// 计算台状态（Copy 的句柄集合，传给各区块组件）。
#[derive(Clone, Copy)]
pub(super) struct ToolsDeckState {
  /// 当前工位 id（页面顺序里的工具 id）。
  pub active: RwSignal<&'static str>,
  pub filter: ToolFilter,
  /// 窄屏工位全图是否展开（桌面恒展开，状态只影响 ≤900）。
  pub map_open: RwSignal<bool>,
  /// 768–899px 的目录是否展开（<768 由 `ModernMenuDrawer` 接管）。
  pub cat_open: RwSignal<bool>,
  /// 窄屏抽屉开关。
  pub drawer_open: RwSignal<bool>,
}

/// 新建计算台状态。必须在组件体里调用（筛选防抖会挂 `Effect`）。
pub(super) fn use_tools_deck() -> ToolsDeckState {
  let default_id = PAGE_ORDER
    .first()
    .map(|(id, _)| *id)
    .unwrap_or("freq-wavelength");
  ToolsDeckState {
    active: RwSignal::new(default_id),
    filter: use_tool_filter(),
    map_open: RwSignal::new(false),
    cat_open: RwSignal::new(false),
    drawer_open: RwSignal::new(false),
  }
}
