//! 趋势柱（设计板 `.s9-weekly-chart`）：一条按天的双段柱图。
//!
//! 与 `ModernDistBars`（纵向迷你柱、柱顶读数、柱下标签）的分工：那个是「一组分布」，
//! 这里是**按时间连续的一串柱** —— 下半段复习、上半段新题，最后 N 列铺窗口底色，
//! 一条日均虚线；整图只有一个 Tab 停靠，方向键移动游标（不把 14 根柱都塞进 Tab 链）。
//!
//! 取值只走 token：新题 `--md-blue`、复习 `--md-fg-muted`、窗口底色 `--md-surface-2`、
//! 网格与日均线 `--md-border` / `--md-border-strong`。

mod bars;
mod legend;

pub use bars::{ModernTrendBars, TrendBar};
pub use legend::{ModernTrendLegend, TrendLegendItem, TrendLegendKind};
