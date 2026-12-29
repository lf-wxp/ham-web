//! 接收机关键指标（`/receiver`）：灵敏度、选择性、动态范围、三阶截点与噪声基础。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_receiver` 落成 S9「接收机指标台」
//! （RX BENCH，`modern/`：页头信号窗口 + 三步读法 → 4 项读数 → 01 指标牌
//! A 核心三项 / B 失真与假响应 → 02 噪声链 → 03 接收调整）；像素风保留旧版
//! 「6 行三列表 + 噪声定义 + 改善要点」（`pixel.rs`）。两套共用
//! `ham_web_core::receiver::{RECEIVER_METRICS, NOISE_BASICS, RECEIVER_TIPS}` 与
//! 派生元数据；页头不经过 `KnowledgePage`，知识库词典在派发前挂一次
//! （`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 接收机关键指标页。
#[component]
pub fn ReceiverPage() -> impl IntoView {
  set_title("shell.receiver-specs");
  // 两套皮肤都渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernReceiverPage /> }.into_any();
  }
  view! { <pixel::PixelReceiverPage /> }.into_any()
}
