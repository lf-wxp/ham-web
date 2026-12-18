//! 法规原文库：条文原文 + 题目 ↔ 条款双向关联。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_radio_law` 落成 S9「法典卷宗」
//! （`modern/`）；像素风保留原两张长卡片与条文平铺（`pixel.rs`）。
//! 数据口径两套共用 `ham_web_core::radio_law`：静态编译期常量，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 法规原文库页。
#[component]
pub fn RadioLawPage() -> impl IntoView {
  set_title("knowledge.radio-law");
  // 本页渲染 `crates/core` 的中文原文（`kt_tracked`），译文词典要自己挂一次拉取，
  // 否则以英文 / 西语直接打开本页时词典永远不来、这些文案停在中文。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernRadioLawPage /> }.into_any();
  }
  view! { <pixel::PixelRadioLawPage /> }.into_any()
}
