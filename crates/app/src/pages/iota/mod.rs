//! IOTA 海岛通联速查（`/iota`）。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_iota` 落成 S9「岛组档案台」
//! （ISLAND DOSSIER，`modern/`：页头岛组档案卡 → 01 核心概念：IOTA 字标 /
//! AS–xxx 编号解剖 / 两张角色卡 / 金边奖状条 / 关系链 → 02 四条要点批注）；
//! 像素风保留旧版「页头 + 核心概念 + 参与要点」两段静态内容（`pixel.rs`）。
//! 两套共用 `ham_web_core::iota::{IOTA_CONCEPTS, IOTA_TIPS}` 与呈现元数据；
//! 现代风自带页头（不经 `KnowledgePage`），知识库词典在现代分支挂一次
//! （`data::use_knowledge_i18n`）；像素风走 `KnowledgePage`，由其代挂。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// IOTA 海岛通联页。
#[component]
pub fn IotaPage() -> impl IntoView {
  set_title("shell.iota");
  if crate::kit::is_modern_at_mount() {
    // 现代风渲染 `crates/core` 的中文原文却不经过 `KnowledgePage`，译文词典要自己挂一次拉取。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernIotaPage /> }.into_any();
  }
  view! { <pixel::PixelIotaPage /> }.into_any()
}
