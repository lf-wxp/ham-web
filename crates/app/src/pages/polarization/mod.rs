//! 天线极化速查：水平、垂直与圆极化。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_polarization` 落成 S9「极化对表台」
//! （`modern/`：页头波前仪 → 01 四类极化 → 02 极化匹配 → 03 判断四问）；
//! 像素风保留旧版「页头 + 两个区块」（`pixel.rs`）。数据口径两套共用
//! `ham_web_core::polarization::{POLARIZATION_TYPES, POLARIZATION_TIPS}`：编译期常量，
//! 不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 天线极化页。
#[component]
pub fn PolarizationPage() -> impl IntoView {
  set_title("shell.polarization");
  if crate::kit::is_modern_at_mount() {
    // 现代风页头不经过 KnowledgePage，且页面渲染 crates/core 的中文原文，需要在这里订阅词典。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernPolarizationPage /> }.into_any();
  }
  view! { <pixel::PixelPolarizationPage /> }.into_any()
}
