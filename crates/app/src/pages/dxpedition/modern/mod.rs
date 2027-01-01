//! DX 远征（现代风）：S9 远征任务书（EXPEDITION DOSSIER）。

mod concept_card;
mod crew_figure;
mod dossier_panel;
mod fund_figure;
mod glyph;
mod head;
mod head_main;
mod labels;
mod log_figure;
mod mission_strip;
mod page;
mod protocol_panel;
mod rarity_figure;
mod readout;
mod route_figure;
mod route_line;
mod split_figure;
mod step_row;
#[cfg(test)]
mod tests;

pub(crate) use page::ModernDxpeditionPage;
