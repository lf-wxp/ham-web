//! 电子电路基础（`/electronics`）：常见元件、基本电路单元与关键公式速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_electronics` 落成 S9「电路实验台」
//! （`modern/`：页头十枚符号墙 + 四档读法 → 4 项读数 → 01 元件册 → 02 识别台 →
//! 03 电路册 → 04 公式台）；像素风保留旧版「元件表 + 元件识别 + 电路与公式两段」
//! （`pixel.rs`）。两套共用 `ham_web_core::electronics::{COMPONENTS, CIRCUITS, FORMULAS}`；
//! 现代风页头不经过 `KnowledgePage`，知识库词典在派发前挂一次（`data::use_knowledge_i18n`）。

mod component_quiz;
mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 电子电路基础页。
#[component]
pub fn ElectronicsPage() -> impl IntoView {
  set_title("shell.electronics-basics");
  if crate::kit::is_modern_at_mount() {
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernElectronicsPage /> }.into_any();
  }
  view! { <pixel::PixelElectronicsPage /> }.into_any()
}
