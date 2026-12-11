//! 学习报告（现代风）：按设计板 `pg_report` 落成「学习总账」。
//!
//! 版式：页头 → 封面导语 → 01 学习读数（3 主 + 3 次）→ 7/5 双栏
//! （02 通联统计 / 03 签发）→ 本地数据说明（在签发面板内）。
//! 读数、正确率量条与签发说明都是通用件：`ModernReadoutRow`（带轻重档与附加插槽）、
//! `ModernScaleMeter`、`ModernPanel`、`ui::BarMeter`；这里只编排版式。

mod issue_panel;
mod lead;
mod logbook_panel;
mod page;
mod study_panel;

pub(super) use page::ModernReport;
