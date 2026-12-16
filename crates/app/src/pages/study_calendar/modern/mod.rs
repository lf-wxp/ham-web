//! 备考日历（现代风）：按设计板 `pg_study_calendar` 落成「备考排班台」。
//!
//! 版式：页头 → 备考计划条（读数 + 三件设置）→ 主栅格 8/4（未来 14 天排班 /
//! 今日任务 + 最近 14 天作答）。像素风保留旧卡片布局（`page.rs` 之外的 `pixel.rs`）。
//! 数据口径与旧页面一致：只读本地存档，2 秒轮询计划，页面进入时快照错题时间轴与
//! 今日作答；没有新增存储 key、筛选、详情或写操作。

mod history_panel;
mod page;
mod plan_panel;
mod roster_panel;
mod roster_row;
mod today_panel;

pub(super) use super::{poll_plan, weekday_key};
pub(super) use page::ModernStudyCalendar;
