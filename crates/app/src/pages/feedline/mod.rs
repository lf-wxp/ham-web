//! 天线匹配与馈线速查：常见馈线、匹配器件与概念、失配程度与后果。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_feedline` 落成 S9「匹配链路台」
//! （`modern/`：页头驻波表 + 4 项读数 → 01 馈线册 → 02 匹配与读数 → 03 失配阶梯）；
//! 像素风保留旧版三段卡片（`pixel.rs`）。数据口径两套共用
//! `ham_web_core::feedline::{FEEDLINES, MATCHING, MISMATCH}` 及派生元数据：
//! 编译期静态数据，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 天线匹配与馈线页。
#[component]
pub fn FeedlinePage() -> impl IntoView {
  set_title("shell.matching-feedlines");
  if crate::kit::is_modern_at_mount() {
    // 现代风页头不经过 KnowledgePage，且页面渲染 crates/core 的中文原文，需要在这里订阅词典。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernFeedlinePage /> }.into_any();
  }
  view! { <pixel::PixelFeedlinePage /> }.into_any()
}
