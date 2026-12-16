//! 考点速查手册：按一级分类整理高频考点，考前浏览，支持整册打印。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_cheat_sheet` 落成「封面 + 目录 +
//! 01–10 章定义行 + 手册完 + A4 打印」（`modern/`）；像素风保留原卡片版式
//! （`pixel.rs`）。数据口径两套共用 `ham_web_core::cheat_sheet::sections()`：
//! 静态编译期数据，没有请求、没有存储、没有筛选与写操作。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::i18n::tp;
use crate::util::set_title;

/// 「N 个考点」的复数文案：像素风与现代风的目录 / 章头 / 徽标共用同一入口。
pub(super) fn points_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.points", count, &[&n])
}

/// 考点速查手册页。
#[component]
pub fn CheatSheetPage() -> impl IntoView {
  set_title("exam.exam-points-handbook");
  // 页面渲染 `crates/core` 的中文原文（分类名 / 条目名 / 说明），译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();

  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernCheatSheet /> }.into_any();
  }
  view! { <pixel::PixelCheatSheet /> }.into_any()
}
