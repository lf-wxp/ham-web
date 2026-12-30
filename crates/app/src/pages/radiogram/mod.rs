//! NTS Radiogram / ICS-213 报文（`/radiogram`）：两种应急报文的格式、读数与字段速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_radiogram` 落成 S9「报文台」
//! （MESSAGE DESK，`modern/`：页头样例报头 + 报文索引 → 两种格式 → NTS 报文结构
//! （样板 + 检查读数）→ 报头字段 → 优先级 → 处理指令 HX → ICS-213 字段）；
//! 像素风保留旧版「核心概念 + 报头表 + 优先级表 + HX + ICS + 要点」（`pixel.rs`）。
//! 两套共用 `ham_web_core::radiogram_knowledge::*` 与呈现元数据；页头不经过
//! `KnowledgePage`，知识库词典在派发前挂一次（`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// NTS Radiogram / ICS-213 报文页。
#[component]
pub fn RadiogramPage() -> impl IntoView {
  set_title("knowledge.radiogram");
  // 两套皮肤都渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernRadiogramPage /> }.into_any();
  }
  view! { <pixel::PixelRadiogramPage /> }.into_any()
}
