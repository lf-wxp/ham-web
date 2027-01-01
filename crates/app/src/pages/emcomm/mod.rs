//! 应急通信 EmComm（`/emcomm`）：组织、现场节点、应急频率与值班五律。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_emcomm` 落成 S9「应急通信值班台」
//! （EMCOMM WATCH DESK，`modern/`：页头值班台卡 → 01 组织与概念 → 02 现场节点与报文 →
//! 03 应急频率 → 04 值班五律）；像素风保留旧版「三张卡片：组织与概念 / 应急常用频率 /
//! 操作要点」（`pixel.rs`）。两套共用 `ham_web_core::emcomm::{EMCOMM_CONCEPTS,
//! EMCOMM_FREQS, EMCOMM_TIPS}` 与呈现元数据；现代风自带页头（不经 `KnowledgePage`），
//! 知识库词典在现代分支挂一次（`data::use_knowledge_i18n`）；像素风走 `KnowledgePage`，由其代挂。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 应急通信 EmComm 页。
#[component]
pub fn EmcommPage() -> impl IntoView {
  set_title("shell.emergency-comms-title");
  if crate::kit::is_modern_at_mount() {
    // 现代风渲染 `crates/core` 的中文原文却不经过 `KnowledgePage`，译文词典要自己挂一次拉取。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernEmcommPage /> }.into_any();
  }
  view! { <pixel::PixelEmcommPage /> }.into_any()
}
