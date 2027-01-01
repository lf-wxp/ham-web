//! 活动日历（`/events`）：展会 / 火腿节与年度通联活动、流星雨时刻表与追踪入口。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_events` 落成 S9「年度活动年鉴」
//! （ANNUAL ALMANAC，`modern/`：页头下一场闸门 → 01 年度轨道 → 02 活动账本 →
//! 03 流星窗口 → 04 追踪入口）；像素风保留旧版「全年活动 / 流星雨时刻表 / 追踪 DX 远征与竞赛」
//! （`pixel.rs`）。两套共用 `ham_web_core::events::HAM_EVENTS`、`ham_web_core::meteor_showers`
//! 与页面常量 [`TRACKING_LINKS`]；现代风自带页头，两套都渲染 `crates/core` 的中文原文，所以
//! 本页挂一次知识库词典（`data::use_knowledge_i18n`）。
//!
//! 页面没有筛选 / 搜索框 / 排序控件 / 详情 / 请求；唯一的写操作是「加入提醒」把下一届开始日
//! UTC 零点写入 `/countdown`。页尾「相关主题」由路由外壳追加，`/events` 没有自测块。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 追踪 DX 远征与竞赛的延伸入口：`(路由, 标题, 说明)`，顺序即原页顺序。
pub(super) const TRACKING_LINKS: &[(&str, &str, &str)] = &[
  (
    "/contest-calendar",
    "竞赛日历",
    "全球主要竞赛的开赛时间，可一键加入提醒。",
  ),
  ("/dxpedition", "DX 远征", "远征的玩法、波段与追逐技巧。"),
  (
    "/dx-spots",
    "DX 实时热点",
    "实时查看当前正在呼叫的远征电台。",
  ),
  ("/iota", "IOTA 海岛通联", "海岛编号与海岛通联活动。"),
  ("/portable", "SOTA / POTA", "山顶与公园活动，含编号查询。"),
  (
    "/most-wanted",
    "DXCC 稀有度榜单",
    "最稀有的实体，远征多奔这些目标。",
  ),
];

/// 活动日历页。
#[component]
pub fn EventsPage() -> impl IntoView {
  set_title("knowledge.event-calendar");
  // 本页渲染 `crates/core` 的中文原文（像素风不经 `KnowledgePage`，现代风自带页头），词典挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernEventsPage /> }.into_any();
  }
  view! { <pixel::PixelEventsPage /> }.into_any()
}
