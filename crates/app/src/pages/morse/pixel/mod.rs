//! 莫尔斯电码（像素风）：保留原卡片 + Tabs 版式。
//!
//! 现代风在 `../modern/` 按设计板 `morse` 落成 S9 电键台；两套皮肤共用
//! `ham_web_core::morse` / `morse_store` / `koch` / `cw_runner` 与界面词条。

mod abbrev_quiz;
mod body;
mod callsign_runner;
mod cw_decoder;
mod koch_trainer;
mod morse_card;
mod morse_trainer;
mod page;
mod pill_button;
mod send_trainer;
mod stats_panel;
mod word_copy;

pub(crate) use page::PixelMorsePage;
