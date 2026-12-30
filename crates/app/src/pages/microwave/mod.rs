//! 微波通信（`/microwave`）：10GHz+ 频段、抛物面天线与操作要点。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_microwave` 落成 S9「微波链路台」
//! （MICROWAVE LINK BENCH，`modern/`：页头点对点链路台 + 三步读法 → 4 项读数 →
//! 01 波段梯（共用 8–52 GHz 频率尺 + 3 行）→ 02 抛物面链（链路剖面 + 3 条概念）→
//! 03 开台三则（3 张要点卡））；像素风保留旧版「微波频段表 + 核心概念 + 操作要点」
//! （`pixel.rs`）。两套共用 `ham_web_core::microwave::{MICROWAVE_BANDS,
//! MICROWAVE_CONCEPTS, MICROWAVE_TIPS}` 与呈现元数据；页头不经过 `KnowledgePage`，
//! 知识库词典在派发前挂一次（`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 微波通信页。
#[component]
pub fn MicrowavePage() -> impl IntoView {
  set_title("shell.microwave");
  // 两套皮肤都渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernMicrowavePage /> }.into_any();
  }
  view! { <pixel::PixelMicrowavePage /> }.into_any()
}
