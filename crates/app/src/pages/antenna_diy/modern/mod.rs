//! 天线 DIY（现代风）：S9 施工单（BUILD SHEET）。

mod build_card;
mod eq_card;
mod figure;
mod figure_row;
mod flow;
mod flow_step;
mod handoff_panel;
mod head;
mod head_side;
mod labels;
mod lambda_card;
mod model_row;
mod models;
mod origin_panel;
mod page;
mod readouts;
mod register_panel;
#[cfg(test)]
mod tests;

pub(crate) use page::ModernAntennaDiyPage;
