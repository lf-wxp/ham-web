//! 闪卡刷题（现代风）：S9 闪卡过题台。
//!
//! 页头（眉标 / 标题 / 副标题 / 题库范围行）→ 会话带（第 N / M 题、进度轨、
//! 会 / 不会 / 跳过、阶段标签）→ 8 / 4 双栏（左：共享题卡 + 思考提示 / 折叠解析 +
//! 操作条 + 卡组；右：本轮读数 + 自评口径）；结算、加载与空题库复用同一块板。
//! 题卡沿用全站 `QuestionCard`，不复制第二套题头 / 选项；会话状态与动作由
//! [`super::state::FlashState`] 统一提供。

mod actions;
mod deck;
mod empty;
mod finish;
mod focus;
mod head;
mod labels;
mod loading;
mod page;
mod readout;
mod rules;
mod scope;
mod session;
mod stage;
#[cfg(test)]
mod tests;
mod think;
mod trio;

pub(crate) use super::state::FlashState;
pub(crate) use page::ModernFlashcardsPage;
