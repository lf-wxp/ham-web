//! 波段规划：IARU 业余波段划分（三区，中国大陆口径）与各模式子段。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_bandplan` 落成 S9「波段规划台」
//! （`modern/`：页头 360px 波段架 → 4 项读数 → 01 7 条窗口轨 → 02 5 条避让轨 →
//! 03 4 组 15 波段 33 子段正册 → 溯源）；像素风保留旧版「页头 + 模式窗口表 +
//! 避让表 + 15 张波段卡」（`pixel.rs`）。数据口径两套共用
//! `ham_web_core::bandplan::{BAND_PLANS, MODE_WINDOWS, AVOID_RANGES, BAND_GROUPS}`
//! 与派生元数据：静态编译期常量，不写 URL / 存档 / 网络。

mod avoid_ranges_table;
mod band_plan_card;
mod mode_windows_table;
mod modern;
mod pixel;

use ham_web_core::bandplan::MODE_WINDOWS;
use leptos::prelude::*;

use crate::i18n::tf;
use crate::util::set_title;

// 题库边界与正册并不完全一致，两套皮肤都须在窗口前说明。
fn windows_intro_text() -> String {
  tf(
    "knowledge.bp-windows-intro",
    &[&MODE_WINDOWS.len().to_string()],
  )
}

/// 波段规划页。
#[component]
pub fn BandPlanPage() -> impl IntoView {
  set_title("shell.band-plan");
  if crate::kit::is_modern_at_mount() {
    // 现代风页头不经过 KnowledgePage，且页面渲染 crates/core 的中文原文，需要在这里订阅词典。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernBandPlanPage /> }.into_any();
  }
  view! { <pixel::PixelBandPlanPage /> }.into_any()
}
