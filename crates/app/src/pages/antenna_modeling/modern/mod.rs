//! 天线建模软件（现代风）：S9 建模工作台（MODELING BENCH）。

mod calc_sketch;
mod dipole_calc;
mod estimate_panel;
mod flow_list;
mod head;
mod height_control;
mod height_mini;
mod labels;
mod notes_panel;
mod page;
mod pattern_mini;
mod pattern_rail;
mod pattern_read;
mod pattern_stage;
mod pipeline;
mod pipeline_glyph;
mod readouts;
mod scope_panel;
mod software_ledger;
mod software_panel;
#[cfg(test)]
mod tests;
mod tip_card;
mod vertical_calc;
mod yagi_calc;

pub(crate) use page::ModernAntennaModelingPage;
