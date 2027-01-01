//! Winlink 无线邮件（`/winlink`）：系统、调制方式、可靠性与应急要点速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_winlink` 落成 S9「Winlink 邮件中继台」
//! （MAIL RELAY CONSOLE，`modern/`：页头分发单 → 01 系统与网关 → 02 调制方式 →
//! 03 可靠性与速率 → 04 应急用法与要点）；像素风保留旧版「核心概念 / 常用调制方式 /
//! 应急用法与要点」三张卡片（`pixel.rs`）。两套共用 `ham_web_core::winlink::{WINLINK_CONCEPTS,
//! WINLINK_MODES, WINLINK_TIPS}` 与呈现元数据；现代风自带页头（不经 `KnowledgePage`），
//! 知识库词典在现代分支挂一次（`data::use_knowledge_i18n`）；像素风走 `KnowledgePage`，由其代挂。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// Winlink 无线邮件页。
#[component]
pub fn WinlinkPage() -> impl IntoView {
  set_title("knowledge.winlink-radio-email");
  if crate::kit::is_modern_at_mount() {
    // 现代风渲染 `crates/core` 的中文原文却不经过 `KnowledgePage`，译文词典要自己挂一次拉取。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernWinlinkPage /> }.into_any();
  }
  view! { <pixel::PixelWinlinkPage /> }.into_any()
}
