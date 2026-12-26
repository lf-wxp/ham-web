//! 听题模式：自动朗读题干、选项，停顿思考后读出答案（可选解析），适合通勤时免手刷题。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_listen` 落成 S9「听题收信机」
//! （`modern/`：页头 → 接收机 → 题面 → 调谐）；像素风保留旧版式（`pixel.rs`）。
//! 设置、加载、播放脚本与位置记忆只有一份（[`state::ListenState`]），两套界面读同一份状态。

mod modern;
mod page;
mod pixel;
mod state;

pub use page::ListenPage;
