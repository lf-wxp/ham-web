//! 电源供应（`/power-supply`）：线性电源、开关电源与稳压供电要点。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_power_supply` 落成 S9「直流供电台」
//! （DC POWER BENCH，`modern/`：页头 13.8V 母线示意 + 三档读法 → 4 项读数 →
//! 01 电源三型 → 02 直流母线 → 03 选用四查）；像素风保留旧版「电源类型表 +
//! 概念网格 + 要点清单」（`pixel.rs`）。两套共用 `ham_web_core::power_supply::{SUPPLY_TYPES,
//! SUPPLY_CONCEPTS, SUPPLY_TIPS}` 与其派生元数据；页头不经过 `KnowledgePage`，知识库词典在
//! 派发前挂一次（`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 电源供应页。
#[component]
pub fn PowerSupplyPage() -> impl IntoView {
  set_title("shell.power-supplies");
  // 两套皮肤都渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernPowerSupplyPage /> }.into_any();
  }
  view! { <pixel::PixelPowerSupplyPage /> }.into_any()
}
