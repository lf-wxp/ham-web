//! 分区台跨区块共享的信号与动作。
//!
//! 所有字段都是 `Copy` 的信号 / 回调句柄：工具条、地图、读数栏、标尺按值拿同一份状态，
//! 既不重复建状态，也不靠上下文在兄弟组件之间传值。

use std::sync::Arc;

use ham_web_core::dxcc_map::DxccShapes;
use leptos::prelude::*;

use crate::data::LoadState;

/// 分区台的共享状态与动作（见 [`super::page::ModernZoneMapPage`]）。
#[derive(Clone, Copy)]
pub(super) struct ZoneState {
  /// `true` = CQ 分区（1–40），`false` = ITU 分区（1–90）。
  pub is_cq: RwSignal<bool>,
  /// 当前选中的分区号。
  pub selected: RwSignal<Option<u8>>,
  /// 方向键只移动标尺停点，不改变已选分区。
  pub ruler_focus: RwSignal<u8>,
  /// 定位 / 点选的 DXCC 实体编号（金色描边与脉冲）。
  pub hit: RwSignal<Option<u16>>,
  /// 搜索框内容。
  pub query: RwSignal<String>,
  /// 保留失败的原始查询（含空串），让提示按当前语言生成。
  pub failed_query: RwSignal<Option<String>>,
  /// 定位后居中地图的目标 `(纬度, 经度)`。
  pub focus: RwSignal<Option<(f64, f64)>>,
  /// 外部复位地图视图的计数器：每次自增就把视口拉回整张世界地图。
  pub view_reset: RwSignal<u32>,
  /// 地图悬停处经纬度 `(纬度, 经度)`（`MapView` 的 `hover_signal`）。
  pub hover: RwSignal<Option<(f64, f64)>>,
  /// 悬停区域：`(DXCC 编号, clientX, clientY)`，供地图浮层 tooltip 定位。
  pub tip: RwSignal<Option<(u16, f64, f64)>>,
  /// 边界二进制加载状态。
  pub load_state: ReadSignal<LoadState<Arc<DxccShapes>>>,
  /// 加载失败后的重试回调。
  pub retry: Callback<()>,
  /// 就绪后的 `(有边界实体数, 仅有中心点实体数)`；加载中 / 失败为 `None`。
  pub shape_stats: Signal<Option<(usize, usize)>>,
  /// 执行定位（读取搜索框）。
  pub locate: Callback<()>,
  /// 清除输入 / 错误 / 定位 / 选中 / 视图。
  pub clear: Callback<()>,
  /// 切换制式（`true` = CQ）。
  pub set_mode: Callback<bool>,
  /// 输入框变化（同时清除旧错误）。
  pub set_query: Callback<String>,
  /// 标尺选分区。
  pub select_zone: Callback<u8>,
  /// 地图点区域（参数为 DXCC 编号字符串）。
  pub pick_region: Callback<String>,
  /// 读数栏点实体行：高亮并居中该实体。
  pub focus_entity: Callback<u16>,
}
