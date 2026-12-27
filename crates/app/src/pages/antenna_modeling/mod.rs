//! 天线建模软件速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_antenna_modeling` 落成 S9「建模工作台」
//! （`modern/`：页头 + 建模链路 → 4 项读数 → 01 方向图台 → 02 三联尺寸估算 →
//! 03 软件与流程 → 04 要点与工具）；像素风保留旧版「页头 + 方向图卡 + 三个尺寸卡 +
//! 软件表 + 流程 + 要点」（`pixel/`）。两套共用
//! `ham_web_core::antenna_modeling::{MODELING_SOFTWARE, MODELING_STEPS, MODELING_TIPS}`、
//! `antenna_pattern` 与 `antenna_design`；知识库词典各挂一次：现代风在 `modern/page.rs`，
//! 像素风在 `pixel/page.rs`。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 天线建模软件页。
#[component]
pub fn AntennaModelingPage() -> impl IntoView {
  set_title("shell.antenna-modeling-title");
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernAntennaModelingPage /> }.into_any();
  }
  view! { <pixel::PixelAntennaModelingPage /> }.into_any()
}
