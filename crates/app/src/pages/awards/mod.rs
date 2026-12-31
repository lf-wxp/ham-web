//! DX 奖状体系速查（`/awards`）。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_awards` 落成 S9「奖状认证墙」
//! （AWARD REGISTRY WALL，`modern/`：页头证书样本 + 4 项读数 → 01 奖状墙 →
//! 02 计数对象索引）；像素风保留旧版「页头 + 主要国际奖状表」（`pixel.rs`）。
//! 两套共用 `ham_web_core::awards::{AWARDS, AWARD_META}` 与派生计数；页头不经过
//! `KnowledgePage`，知识库词典在派发前挂一次（`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// DX 奖状体系页。
#[component]
pub fn AwardsPage() -> impl IntoView {
  set_title("shell.dx-awards-title");
  // 两套皮肤都渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernAwardsPage /> }.into_any();
  }
  view! { <pixel::PixelAwardsPage /> }.into_any()
}
