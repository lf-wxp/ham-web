//! 天线补充专题：垂直天线与地网、陷阱偶极子、对数周期天线、dBi 与 dBd 的增益口径。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_antenna_topics` 落成 S9「天线现场记录」
//! （`modern/`：页头四题索引 + 4 项读数 → 01 垂直与地网 → 02 陷阱 → 03 LPDA → 04 增益口径）；
//! 像素风保留旧版「页头 + 八个同权区块」（`pixel.rs`）。两套共用
//! `ham_web_core::antenna_topics` 的原文常量与呈现派生；页尾的自测 3 题与相关主题 4 条
//! 由路由外壳追加。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 天线补充专题页。
#[component]
pub fn AntennaTopicsPage() -> impl IntoView {
  set_title("shell.antenna-topics");
  // 两套皮肤都渲染 crates/core 的中文原文；现代风不经过 KnowledgePage，在派发前挂词典。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernAntennaTopicsPage /> }.into_any();
  }
  view! { <pixel::PixelAntennaTopicsPage /> }.into_any()
}
