//! DX 远征（`/dxpedition`）。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_dxpedition` 落成 S9「远征任务书」
//! （EXPEDITION DOSSIER，`modern/`：页头远征条 + 4 项读数 → 01 五张档案卡 →
//! 02 五步规程 + split 示意）；像素风保留旧版「页头 + 核心概念 + 追远征台要点」
//! 两张卡（`pixel.rs`）。
//! 两套共用 `ham_web_core::dxpedition::{DXPED_CONCEPTS, DXPED_TIPS}` 与呈现元数据；
//! 现代风自带页头（不经 `KnowledgePage`），知识库词典在现代分支挂一次
//! （`data::use_knowledge_i18n`）；像素风走 `KnowledgePage`，由其代挂。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// DX 远征页。
#[component]
pub fn DxpeditionPage() -> impl IntoView {
  set_title("radio.dxpeditions");
  if crate::kit::is_modern_at_mount() {
    // 现代风渲染 `crates/core` 的中文原文却不经过 `KnowledgePage`，译文词典要自己挂一次拉取。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernDxpeditionPage /> }.into_any();
  }
  view! { <pixel::PixelDxpeditionPage /> }.into_any()
}
