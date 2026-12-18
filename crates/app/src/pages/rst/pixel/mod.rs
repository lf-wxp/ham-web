//! RST 信号报告（像素风）：保留原卡片 + 听辨 / 测验版式。
//!
//! 现代风在 `../modern/` 按设计板 `pg_rst` 落成「通道索引 + 报告结构 + R 横条 /
//! S·T 双列 + 判读练习」；两套皮肤共用 `ham_web_core::rst` 与界面词条。

mod label_list;
mod listen;
mod page;
mod quiz;

pub(crate) use page::PixelRstPage;
