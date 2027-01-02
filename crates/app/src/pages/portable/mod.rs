//! 户外便携操作（`/portable`）：SOTA、POTA 等设台项目与编号查询。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_portable` 落成 S9「野外设台台面」
//! （FIELD STATION，`modern/`：页头野外设台图 → 4 项读数 → 01 主要项目 → 02 编号查询 →
//! 03 便携要点）；像素风保留旧版「主要项目 + 编号查询 + 便携要点」三块（`pixel.rs`）。
//! 两套共用 `ham_web_core::portable::{PORTABLE_PROGRAMS, PORTABLE_TIPS}`、呈现元数据
//! 与 `lookup::PortableLookupState` 查询状态机。两套皮肤都渲染 `crates/core` 的中文原文：
//! 现代风自带页头（不经 `KnowledgePage`），像素风也不是 `KnowledgePage` 页面，因此
//! 知识库词典在风格分支之前挂一次（`data::use_knowledge_i18n`），两套都能拿到译文。

mod lookup;
mod modern;
mod pixel;
mod pixel_lookup;

use leptos::prelude::*;

use crate::util::set_title;

/// 户外便携操作页。
#[component]
pub fn PortablePage() -> impl IntoView {
  set_title("shell.portable-operation");
  // 本页两套皮肤都渲染 `crates/core` 的中文原文，且都不经过 `KnowledgePage`：
  // 译文词典要在风格分支之前挂一次拉取，否则像素风在英 / 西语界面会停在中文。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernPortablePage /> }.into_any();
  }
  view! { <pixel::PixelPortablePage /> }.into_any()
}
