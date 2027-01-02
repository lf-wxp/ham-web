//! 中继台与数字网关速查（`/repeater`）：中继原理、数字中继与热点、按国家查询
//! RepeaterBook（筛选 / CHIRP 导出 / 无线电地平线）与互联网语音网关。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_repeater` 落成 S9「中继台值班台」
//! （`modern/`：页头与数据管线 → 4 项读数 → 01 中继原理 → 02 数字中继与网关 →
//! 03 查询台 → 04 互联网语音网关）；像素风保留旧版 `KnowledgePage` +
//! `ConceptsSection` + `TableSection` + `RepeaterLookup` + `RepeaterHorizon`
//! （`pixel.rs`）。两套共用 `ham_web_core::repeater` 常量与 `lookup` / `horizon`
//! 的查询状态和几何；现代风自带页头（不经 `KnowledgePage`），知识库词典挂一次
//! （`data::use_knowledge_i18n`）。页尾「自测 3 题」与「相关主题」由路由外壳追加。

mod horizon;
mod lookup;
mod modern;
mod pixel;
mod pixel_horizon;
mod pixel_lookup;

use leptos::prelude::*;

use crate::util::set_title;

/// 中继台与数字网关页。
#[component]
pub fn RepeaterPage() -> impl IntoView {
  set_title("shell.repeaters-gateways");
  if crate::kit::is_modern_at_mount() {
    // 现代风渲染 `crates/core` 的中文原文却不经过 `KnowledgePage`，译文词典要自己挂一次拉取。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernRepeaterPage /> }.into_any();
  }
  view! { <pixel::PixelRepeaterPage /> }.into_any()
}
