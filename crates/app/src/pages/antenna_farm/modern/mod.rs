//! 天线农场规划（现代风）：S9 台站总图（SITE PLAN）。

mod factor_item;
mod figure;
mod figure_svg;
mod group_block;
mod head;
mod labels;
mod ledger_panel;
mod page;
mod readouts;
#[cfg(test)]
mod tests;
mod tip_card;
mod tip_glyph;
mod tips_panel;

pub(crate) use page::ModernAntennaFarmPage;
