//! DX 奖状体系（现代风）：S9 奖状认证墙（AWARD REGISTRY WALL）。

mod award_card;
mod glyph;
mod head;
mod index_cell;
mod index_panel;
mod labels;
mod page;
mod placard;
mod readout;
mod seal;
mod specimen;
#[cfg(test)]
mod tests;
mod wall_panel;

pub(crate) use page::ModernAwardsPage;
