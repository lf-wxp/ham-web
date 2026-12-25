//! 天线阵列与相控阵速查：核心概念、常见阵列类型与设计要点。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_antenna_array` 落成 S9「阵列孔径台」
//! （`modern/`：页头 6×4 孔径示意 + 4 项读数 → 01 原理链 → 02 五型图谱 →
//! 03 设计要点）；像素风保留旧版「页头 + 三个区块」（`pixel.rs`）。数据口径两套共用
//! `ham_web_core::antenna_array::{ARRAY_CONCEPTS, ARRAY_TYPES, ARRAY_TIPS}` 及派生元数据：
//! 静态编译期常量，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 天线阵列与相控阵页。
#[component]
pub fn AntennaArrayPage() -> impl IntoView {
  set_title("shell.antenna-arrays-title");
  if crate::kit::is_modern_at_mount() {
    // 现代风页头不经过 KnowledgePage，且页面渲染 crates/core 的中文原文，需要在这里订阅词典。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernAntennaArrayPage /> }.into_any();
  }
  view! { <pixel::PixelAntennaArrayPage /> }.into_any()
}
