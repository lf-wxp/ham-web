//! QSL 卡片设计速查（`/qsl-card`）：必备信息与设计建议。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_qsl_card` 落成 S9「卡面校样单」
//! （CARD BRIEF，`modern/`：页头 3 组派生计数 + 校样章 → 3 项校样目录 →
//! 01 卡面剖面 + 02 必备信息（7:5 双栏）→ 03 设计四关）；像素风保留旧版
//! 「必备信息 + 设计建议」两个 `KnowledgePage` 区块（`pixel.rs`）。
//! 两套共用 `ham_web_core::qsl_card::{QSL_REQUIRED, QSL_DESIGN_TIPS}` 与呈现元数据；
//! 现代风自带页头（不经 `KnowledgePage`），知识库词典在现代分支挂一次
//! （`data::use_knowledge_i18n`）；像素风走 `KnowledgePage`，由其代挂。
//! 页尾「自测 3 题」与「相关主题 3 条」仍由路由外壳追加。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// QSL 卡片设计速查页。
#[component]
pub fn QslCardPage() -> impl IntoView {
  set_title("shell.qsl-card");
  if crate::kit::is_modern_at_mount() {
    // 现代风渲染 `crates/core` 的中文原文却不经过 `KnowledgePage`，译文词典要自己挂一次拉取。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernQslCardPage /> }.into_any();
  }
  view! { <pixel::PixelQslCardPage /> }.into_any()
}
