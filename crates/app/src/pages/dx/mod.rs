//! DX 远距离通信技巧（`/dx`）。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_dx` 落成 S9「分裂台」
//! （SPLIT CONSOLE，`modern/`：页头分裂台 → 01 四张通道卡 → 02 追台四拍）；
//! 像素风保留旧版「页头 + 核心概念 + 追台要点」两段静态内容（`pixel.rs`）。
//! 两套共用 `ham_web_core::dx::{DX_CONCEPTS, DX_TIPS}` 与呈现元数据；现代风自带页头
//! （不经 `KnowledgePage`），知识库词典在现代分支挂一次（`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// DX 远距离通信技巧页。
#[component]
pub fn DxPage() -> impl IntoView {
  set_title("shell.dx-techniques");
  if crate::kit::is_modern_at_mount() {
    // 现代风渲染 `crates/core` 的中文原文却不经过 `KnowledgePage`，译文词典要自己挂一次拉取。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernDxPage /> }.into_any();
  }
  view! { <pixel::PixelDxPage /> }.into_any()
}
