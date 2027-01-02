//! Maidenhead 网格定位速查：网格层级、精度与应用。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_grid` 落成 S9「网格定位尺」
//! （`modern/`：页头 4 级索引 → 01 字位拆解 → 02 精度阶梯 → 03 三条读法）；
//! 像素风保留旧版页头 + 两张卡片（`pixel.rs`）。数据口径两套共用
//! `ham_web_core::grid_system::{GRID_LEVELS, GRID_NOTES}` 及派生元数据：
//! 编译期静态数据，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// Maidenhead 网格定位页。
#[component]
pub fn GridSystemPage() -> impl IntoView {
  set_title("shell.grid-locator");
  if crate::kit::is_modern_at_mount() {
    // 现代风页头不经过 KnowledgePage，且页面渲染 crates/core 的中文原文，需要在这里订阅词典。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernGridSystemPage /> }.into_any();
  }
  view! { <pixel::PixelGridSystemPage /> }.into_any()
}
