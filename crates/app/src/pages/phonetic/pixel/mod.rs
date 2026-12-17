//! 字母解释法（像素风）：保留原卡片 + 听辨面板版式。
//!
//! 现代风在 `../modern/` 按设计板 `pg_phonetic` 落成「用法条 + 连续拼读册 + 听辨台」；
//! 两套皮肤共用 `ham_web_core::phonetic` 与界面词条。

mod card;
mod listen;
mod page;

pub(crate) use page::PixelPhoneticPage;
