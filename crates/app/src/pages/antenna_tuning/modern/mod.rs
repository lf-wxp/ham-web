//! 天线调试（现代风）：S9 调谐台（TUNING BENCH）。

mod head;
mod labels;
mod loop_panel;
mod page;
mod readouts;
mod step_fig;
mod step_row;
mod sweep;
mod sweep_svg;
#[cfg(test)]
mod tests;
mod tip_card;
mod tips_panel;

pub(crate) use page::ModernAntennaTuningPage;
