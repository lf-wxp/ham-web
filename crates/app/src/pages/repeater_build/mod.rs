//! 中继台建设与维护（`/repeater-build`）：选址、双工器、天线、电源、频率与四条维护要点。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_repeater_build` 落成 S9「台站剖面台」
//! （`modern/`：页头 + 300px 台站铭牌 → 01 台站剖面与五要素 → 02 维护四则）；
//! 像素风保留旧版知识页的两段静态区块（`pixel.rs`：建设要素 + 维护要点）。
//! 两套共用 `ham_web_core::repeater_build::{REPEATER_BUILD, REPEATER_MAINT}` 与呈现元数据。
//! 两套皮肤都渲染 `crates/core` 的中文原文：现代风自带页头（不经 `KnowledgePage`），
//! 像素风虽走 `KnowledgePage`，词典仍在风格分支之前统一挂一次（`data::use_knowledge_i18n`）。
//! 页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加，页面本身不画。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 中继台建设与维护页。
#[component]
pub fn RepeaterBuildPage() -> impl IntoView {
  set_title("shell.repeater-building-title");
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernRepeaterBuildPage /> }.into_any();
  }
  view! { <pixel::PixelRepeaterBuildPage /> }.into_any()
}
