//! 模拟模式：CW、SSB、AM、FM、SSTV 五条传统模拟话音与电报模式速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_analog_modes` 落成 S9「模式台」
//! （`modern/`：页头带宽谱 → 共用对数带宽尺的模式机架 → 10MHz 分界双泳道边带
//! 惯例 → 模拟 vs 数字波形卡）；像素风保留旧 6 列表与两张清单卡（`pixel.rs`）。
//! 数据口径两套共用 `ham_web_core::analog_modes`：静态编译期常量，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 模拟模式页。
#[component]
pub fn AnalogModesPage() -> impl IntoView {
  set_title("shell.analog-modes");
  // 本页渲染 `crates/core` 的中文原文（`kt_tracked`），译文词典要自己挂一次拉取，
  // 否则以英文 / 西语直接打开本页时词典永远不来、这些文案停在中文。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernAnalogModesPage /> }.into_any();
  }
  view! { <pixel::PixelAnalogModesPage /> }.into_any()
}
