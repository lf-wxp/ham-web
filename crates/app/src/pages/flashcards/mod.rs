//! 闪卡刷题：看题 → 心里想答案 → 显示答案 → 自评，适合考前高强度过题。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_flashcards` 落成 S9「闪卡过题台」
//! （`modern/`：页头 → 会话带 → 卡面 + 卡组 + 读数 / 口径右栏，结算、加载与空题库
//! 共用同一块板）；像素风保留旧版单列（`pixel.rs`）。会话状态、加载洗牌与自评写入口径
//! 只有一处（[`state::FlashState`]），两套界面读同一份状态。

mod modern;
mod page;
mod pixel;
mod state;

pub use page::FlashcardsPage;
