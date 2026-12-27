//! NVIS 近垂直入射天波速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_nvis` 落成 S9「天顶台」
//! （`modern/`：页头天顶覆盖盘 + 三格读数 → 01 垂直路径 → 02 频率窗口 →
//! 03 低架天线 → 04 应用与要点）；像素风保留旧版「页头 + 核心概念 + 应用与要点」
//! 两张卡（`pixel.rs`）。两套共用 `ham_web_core::nvis::{NVIS_CONCEPTS, NVIS_TIPS}`；
//! 知识库词典在派发前挂一次（`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// NVIS 近垂直入射天波页。
#[component]
pub fn NvisPage() -> impl IntoView {
  set_title("shell.nvis");
  // 两套皮肤都渲染 crates/core 的中文原文；本页不是 KnowledgePage，词典要在派发前挂一次。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernNvisPage /> }.into_any();
  }
  view! { <pixel::PixelNvisPage /> }.into_any()
}
