//! 天线 DIY 制作速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_antenna_diy` 落成 S9「施工单」
//! （`modern/`：页头长度关系图 + 4 项读数 → 01 工单册 → 02 尺寸同源 → 03 模型交接）；
//! 像素风保留旧版「页头 + 一张 5 列表格」（`pixel.rs`）。两套共用
//! `ham_web_core::antenna_diy::{DIY_ANTENNAS, DIY_BUILDS}` 与 `nec_templates`。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 天线 DIY 页。
#[component]
pub fn AntennaDiyPage() -> impl IntoView {
  set_title("shell.antenna-diy");
  // 两套皮肤都渲染 crates/core 的中文原文，且本页不是 KnowledgePage，词典要在派发前挂一次。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernAntennaDiyPage /> }.into_any();
  }
  view! { <pixel::PixelAntennaDiyPage /> }.into_any()
}
