//! 常见业余天线型式速查：示意简图 + 名称 + 说明。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_antennas` 落成 S9「天线型谱」
//! （`modern/`：页头 -25…+30 dBi 增益量级尺 → 4 项读数 → 01 六族 21 型型式册 →
//! 02 四问用途索引 → 03 六条理论要点）；像素风保留旧版「页头 + 21 张卡片 +
//! 理论要点」（`pixel.rs`）。数据口径两套共用 `ham_web_core::antennas::{ANTENNAS,
//! ANTENNA_THEORY, ANTENNA_FAMILIES, ANTENNA_PICKS}` 及派生元数据：静态编译期常量，
//! 不写 URL / 存档 / 网络。

mod antenna_card;
mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 天线型式页。
#[component]
pub fn AntennasPage() -> impl IntoView {
  set_title("shell.antenna-types");
  if crate::kit::is_modern_at_mount() {
    // 现代风页头不经过 KnowledgePage，且页面渲染 crates/core 的中文原文，需要在这里订阅词典。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernAntennasPage /> }.into_any();
  }
  view! { <pixel::PixelAntennasPage /> }.into_any()
}
