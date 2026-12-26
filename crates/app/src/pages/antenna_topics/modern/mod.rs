//! 天线补充专题（现代风）：S9 天线现场记录（ANTENNA FIELD NOTES）。

mod concept_card;
mod concept_group;
mod droop_figure;
mod eff_figure;
mod gain_panel;
mod gain_ruler;
mod head;
mod head_side;
mod index;
mod index_row;
mod labels;
mod lpda_panel;
mod lpda_read;
mod lpda_vs;
mod method_card;
mod methods;
mod model_bar;
mod page;
mod power_cell;
mod radial_figure;
mod readouts;
mod reflection;
mod register;
#[cfg(test)]
mod tests;
mod trap_choice_card;
mod trap_choices;
mod trap_curve;
mod trap_panel;
mod vertical_panel;
mod wedge;

pub(crate) use page::ModernAntennaTopicsPage;
