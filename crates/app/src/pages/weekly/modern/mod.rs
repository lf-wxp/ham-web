//! 学习周报（现代风）：按设计板 `pg_weekly` 落成「周报值机台」。
//!
//! 页头 → 近 7 天读数带 → 8/4 双栏（趋势 / 最薄弱分类）→ 8/4 双栏
//! （模拟考 / 分享）→ 本地数据注脚。数据与分享回调由父模块准备一次，
//! 这里只做视图；趋势柱与图例是通用件（`kit_modern::ModernTrendBars`）。

mod exams_panel;
mod head;
mod kpi;
mod page;
mod share_panel;
mod trend_panel;
mod weakest_panel;

pub(super) use super::{Weakest, WeeklyData, WeeklyShare};
pub(super) use page::ModernWeekly;
