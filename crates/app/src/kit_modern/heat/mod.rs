//! 热力格与热度图例（设计板 `.s9-atlas-cell` / `.s9-atlas-legend`）。
//!
//! 底色浓淡与左侧档位轨都从核心的 `heat_percent(level)` 与 `level × 25%` 现算
//! （内联成 `--heat` / `--rail`），页面不再各写一张「第几档多深」的表 —— 全站同一
//! 把热力刻度只有一个来源。颜色只走 `--md-danger`（错题量），格内文字一律 `--md-fg`：
//! 最高档底色上 `--md-fg-muted` 的对比度不达标（见 `docs/ui/modern.md` §2.1 状态色）。
//!
//! 复用场景：任何「按 0–4 档排热、点进去练」的条目目录 —— 本页的知识点热力格即为一例；
//! 将来「薄弱专题」「干扰图鉴」这类按热度排序的目录直接用它，不要再画第二种热力格。
//! 与 `/stats` 的矩阵热力（`.md-heat-cell`）不是一回事：那边是二维矩阵里的一格，
//! 这里是「一条可点的目录项」。
//!
//! 文件切分（一文件一组件）：`cell.rs` 是格子、`legend.rs` 是图例、`swatch.rs` 是图例里的
//! 四档小记号，`shared.rs` 只放两边共用的档位取值。

mod cell;
mod legend;
mod shared;
mod swatch;

pub use cell::ModernHeatCell;
pub use legend::ModernHeatLegend;
