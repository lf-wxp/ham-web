//! QRP 低功率操作（`/qrp`）：理念、装台与上台习惯。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_qrp` 落成 S9「低功率值机台」
//! （LOW-POWER DESK，`modern/`：页头功率读数 → 01 功率与姿态 → 02 传播与频率 →
//! 03 装台四件 → 04 上台四条）；像素风保留旧版「三张卡片：核心概念 / 设备建议 / 操作要点」
//! （`pixel.rs`）。两套共用 `ham_web_core::qrp::{QRP_CONCEPTS, QRP_RIGS, QRP_TIPS}`
//! 与呈现元数据；现代风自带页头（不经 `KnowledgePage`），知识库词典在现代分支挂一次
//! （`data::use_knowledge_i18n`）；像素风走 `KnowledgePage`，由其代挂。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// QRP 低功率操作页。
#[component]
pub fn QrpPage() -> impl IntoView {
  set_title("shell.qrp-title");
  if crate::kit::is_modern_at_mount() {
    // 现代风渲染 `crates/core` 的中文原文却不经过 `KnowledgePage`，译文词典要自己挂一次拉取。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernQrpPage /> }.into_any();
  }
  view! { <pixel::PixelQrpPage /> }.into_any()
}
