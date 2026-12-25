//! 巴伦与不平衡变压器（现代风）：S9 巴伦选型台。

mod build_panel;
mod direction_card;
mod figure;
mod figure_svg;
mod head;
mod head_side;
mod identify_panel;
mod impl_card;
mod labels;
mod mix_table;
mod page;
mod pick;
mod ports;
mod power_card;
mod ratio_group;
mod ratio_row;
mod ratios_panel;
mod readouts;
#[cfg(test)]
mod tests;
mod trap;
mod turns;
mod turns_card;

pub(crate) use page::ModernBalunPage;
