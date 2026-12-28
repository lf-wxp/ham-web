//! 电源与电池（`/power`）：5 种电池、直流供电与应急电源要点速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_power` 落成 S9「直流供电台」（DC POWER BENCH，
//! `modern/`：页头 13.8V 母线屏 + 四档读法 → 4 项读数 → 01 电池柜 → 02 母线台 →
//! 03 安全红线 → 04 应急与存放）；像素风保留旧版「常见电池类型表 + 供电与应急电源要点」
//! （`pixel.rs`）。两套共用 `ham_web_core::power::{BATTERIES, POWER_TIPS}`；页头不经过
//! `KnowledgePage`，知识库词典在派发前挂一次（`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 电源与电池页。
#[component]
pub fn PowerPage() -> impl IntoView {
  set_title("shell.power-batteries");
  // 两套皮肤都渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernPowerPage /> }.into_any();
  }
  view! { <pixel::PixelPowerPage /> }.into_any()
}
