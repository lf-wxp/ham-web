//! 无线电测向 ARDF（`/ardf`）：测向原理、竞赛频段与交汇定位。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_ardf` 落成 S9「方位台」（BEARING DESK，
//! `modern/`：页头方位盘 → 01 测向链路 → 02 竞赛频段 → 03 交汇定位：方位账本 +
//! 结果台）；像素风保留旧版「核心概念 + 常用频段 + 测向交汇面板」（`pixel/`）。
//! 两套共用 `ham_web_core::ardf` 与 `ham_web_core::df_fix`；现代风自带页头
//! （不经 `KnowledgePage`），知识库词典在现代分支挂一次（`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 无线电测向 ARDF 页。
#[component]
pub fn ArdfPage() -> impl IntoView {
  set_title("shell.ardf-title");
  if crate::kit::is_modern_at_mount() {
    // 现代风渲染 `crates/core` 的中文原文却不经过 `KnowledgePage`，译文词典要自己挂一次拉取。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernArdfPage /> }.into_any();
  }
  view! { <pixel::PixelArdfPage /> }.into_any()
}
