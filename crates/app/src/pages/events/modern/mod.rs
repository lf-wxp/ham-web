//! 活动日历（现代风）：按设计板 `pg_events` 落成 S9「年度活动年鉴」（ANNUAL ALMANAC）。
//!
//! 版式：页头（眉标 `OPERATING / ANNUAL ALMANAC` / 标题 + 等宽后缀 `EVENT CALENDAR` /
//! 5 组派生计数 `10 场活动 · 2 类活动 · 7 个月有活动 · 7 场流星雨 · 6 个延伸入口` /
//! 副标题 / 范围说明 / 读法四步 / 两枚站内动作 + 360px 下一场闸门）→ 01 年度轨道
//! （未来 12 个月，空月保留）→（首帧后）02 活动账本（按季度分组的十场活动）→
//! （首帧后）03 流星窗口（30 天标尺 + 已过峰值单列 + 七行 ZHR 条）→（首帧后）04 追踪入口。
//!
//! 数据口径：10 场活动 × 8 字段与 6 个追踪入口来自 `ham_web_core::events` / 页面常量
//! `TRACKING_LINKS`；流星窗口来自 `ham_web_core::meteor_showers::timetable`；排序、D-day、
//! 月度轨道、季度分组、30 天窗口与 ZHR 缩放都由 core 纯函数派生。唯一的写操作是「加入提醒」
//! 把下一届开始日 UTC 零点写入 `/countdown`。页尾「相关主题」由路由外壳追加，`/events`
//! 没有自测块；设计板专用的页尾 / 版式 / 数据契约 / 族级参考面板、页头签名徽标与设计期
//! 脚注不进产品页。

mod event_row;
mod follow_card;
mod follow_panel;
mod gate;
mod head;
mod labels;
mod ledger_panel;
mod meteor_panel;
mod meteor_row;
mod page;
mod rail_panel;
mod sky_window;

#[cfg(test)]
mod tests;

pub(crate) use page::ModernEventsPage;

use crate::kit_modern::instrument_parts::ReadPathItem;

/// 四步读法：看年轨 → 读账本 → 守流星 → 追远征（色相只编码读法键）。
pub(super) const READPATH: [ReadPathItem; 4] = [
  ("01", "knowledge.ev-read-1", "accent"),
  ("02", "knowledge.ev-read-2", "blue"),
  ("03", "knowledge.ev-read-3", "gold"),
  ("04", "knowledge.ev-read-4", "green"),
];
