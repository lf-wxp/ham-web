//! 听题模式（现代风）：S9 听题收信机。
//!
//! 页头（眉标 / 标题 / 副标题）→ 接收机（题源 + 随机、播放读数 + 四段阶段轨、
//! 走带 + 位置注）→ 题面（共享只读 `QuestionCard`）→ 调谐（语速 / 思考 / 解析）。
//! 设置、播放脚本与位置记忆由 [`super::state::ListenState`] 统一提供；题面继续复用
//! 全站共享题卡，不复制第二套题头 / 选项。

mod head;
mod labels;
mod now;
mod page;
mod question;
mod rail;
mod receiver;
mod source_row;
mod step;
#[cfg(test)]
mod tests;
mod transport;
mod tuning;

pub(crate) use super::state::ListenState;
pub(crate) use page::ModernListenPage;
