//! IOTA 海岛通联（现代风）：S9 岛组档案台（ISLAND DOSSIER）。

mod award_strip;
mod code_block;
mod concepts_panel;
mod dossier;
mod flow_chain;
mod head;
mod labels;
mod note_row;
mod notes_panel;
mod page;
mod program_block;
mod role_card;
mod role_glyph;
mod stamp;
#[cfg(test)]
mod tests;

pub(crate) use page::ModernIotaPage;
