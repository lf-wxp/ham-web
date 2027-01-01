//! DXCC 稀有度榜单（现代风）：S9 稀有度判读台（RARITY BOARD）。
//!
//! 页头三档阶梯样本 → 4 项读数 → 01 实时稀有榜（Club Log，两列名次台）→
//! 02 猎取清单（搜索 + 20 格进度 + 三档分组）→ 03 读法与策略（概念 + 策略）。

mod concept_row;
mod head;
mod head_main;
mod labels;
mod live_panel;
mod live_row;
mod meter;
mod notes_panel;
mod page;
mod progress_cells;
mod readout;
mod specimen;
#[cfg(test)]
mod tests;
mod tip_row;
mod watch_group;
mod watch_panel;
mod watch_row;
mod watch_state;

pub(crate) use page::ModernMostWantedPage;
