//! 实用天线专题速查：EFHW、磁环小环、接收天线与倒 V。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_practical_antennas` 落成 S9「天线选型盘」
//! （`modern/`：页头选型盘 + 4 项读数 → 01 候选盘 → 02 原理注记 → 03 要点）；
//! 像素风保留旧版「页头 + 核心概念 + 天线对比表 + 要点」（`pixel.rs`）。两套共用
//! `ham_web_core::practical_antennas` 的概念、对比表、要点与呈现派生。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 实用天线专题页。
#[component]
pub fn PracticalAntennasPage() -> impl IntoView {
  set_title("knowledge.practical-antenna-topics");
  // 两套皮肤都渲染 crates/core 的中文原文；现代风不经过 KnowledgePage，在派发前挂词典。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernPracticalAntennasPage /> }.into_any();
  }
  view! { <pixel::PixelPracticalAntennasPage /> }.into_any()
}
