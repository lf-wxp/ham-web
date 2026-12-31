//! 通联竞赛（`/contest`）：主要国际竞赛赛历、UTC 开赛日与参赛要点。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_contest` 落成 S9「竞赛发令台」
//! （CONTEST START DESK，`modern/`：页头赛历结构 → 01 下一个竞赛 + 最近开赛日 →
//! 02 赛季轨道 → 03 发令表 → 04 全年竞赛 → 05 参赛要点）；像素风保留旧版
//! 「页头 + 四张卡片」（`pixel/`）。两套共用 `ham_web_core::contest_almanac` 的
//! 7 站竞赛 / 10 个开赛日 / 5 条要点与派生函数；页头不经过 `KnowledgePage`，
//! 知识库词典在派发前挂一次（`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 通联竞赛页。
#[component]
pub fn ContestPage() -> impl IntoView {
  set_title("shell.contesting");
  // 两套皮肤都渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernContestPage /> }.into_any();
  }
  view! { <pixel::PixelContestPage /> }.into_any()
}
