//! 功率放大器（`/amplifier`）：增益、线性度与使用要点。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_amplifier` 落成 S9「末级功放台」
//! （FINAL-STAGE BENCH，`modern/`：页头三问台 + 三步读法 → 4 项读数 →
//! 01 核心概念（A 放大链 2 + B 线性度与类别 3，五张关系图）→ 02 使用要点
//! （四道边界 + 4 张边界卡））；像素风保留旧版「核心概念 + 使用要点」
//! （`pixel.rs`）。两套共用 `ham_web_core::amplifier::{PA_CONCEPTS, PA_TIPS}`
//! 与呈现元数据；页头不经过 `KnowledgePage`，知识库词典在派发前挂一次
//! （`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 功率放大器页。
#[component]
pub fn AmplifierPage() -> impl IntoView {
  set_title("shell.amplifiers");
  // 两套皮肤都渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernAmplifierPage /> }.into_any();
  }
  view! { <pixel::PixelAmplifierPage /> }.into_any()
}
