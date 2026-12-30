//! 车载 / 移动电台（`/mobile`）：车台安装、电源布线与噪声抑制。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_mobile` 落成 S9「整车安装台」
//! （MOBILE INSTALL BAY，`modern/`：页头整车安装图 + 三步读法 → 4 项读数 →
//! 01 核心概念（4 张落点卡）→ 02 安装要点（4 张工位卡）→ 03 操作要点（4 张规则卡））；
//! 像素风保留旧版「核心概念 + 安装要点 + 操作要点」（`pixel.rs`）。两套共用
//! `ham_web_core::mobile::{MOBILE_CONCEPTS, MOBILE_INSTALL, MOBILE_TIPS}` 与呈现元数据；
//! 页头不经过 `KnowledgePage`，知识库词典在派发前挂一次（`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 车载 / 移动电台页。
#[component]
pub fn MobilePage() -> impl IntoView {
  set_title("shell.mobile-stations");
  // 两套皮肤都渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernMobilePage /> }.into_any();
  }
  view! { <pixel::PixelMobilePage /> }.into_any()
}
