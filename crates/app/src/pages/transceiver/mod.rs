//! 收发信机（`/transceiver`）：接收机指标、超外差架构与选购要点。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_transceiver` 落成 S9「收发双链台」
//! （DUAL-CHAIN RIG，`modern/`：页头双链仪 + 三档读法 → 4 项读数 → 01 六项接收指标
//! 与动态范围 / IP3 两张关系图 → 02 四条概念落点 → 03 四条选购决策）；像素风保留旧版
//! 「接收机关键指标表 + 核心概念 + 选购要点」（`pixel.rs`）。两套共用
//! `ham_web_core::transceiver::{RECEIVER_METRICS, TRANSCEIVER_CONCEPTS, BUYING_TIPS}` 与
//! 派生元数据；页头不经过 `KnowledgePage`，知识库词典在派发前挂一次
//! （`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 收发信机页。
#[component]
pub fn TransceiverPage() -> impl IntoView {
  set_title("shell.transceivers");
  // 两套皮肤都渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernTransceiverPage /> }.into_any();
  }
  view! { <pixel::PixelTransceiverPage /> }.into_any()
}
