//! 天线架设与支撑速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_antenna_installation` 落成 S9「架设单」
//! （`modern/`：页头架设剖面 + 4 项读数 → 01 支撑方式阶梯 → 02 架设要点四关）；
//! 像素风保留旧版「页头 + 一张 3 行表格 + 4 条圆点列表」（`pixel.rs`）。
//! 两套共用 `ham_web_core::antenna_installation::{SUPPORT_TYPES, INSTALL_TIPS}`。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 天线架设页。
#[component]
pub fn AntennaInstallationPage() -> impl IntoView {
  set_title("shell.antenna-installation");
  // 两套皮肤都渲染 crates/core 的中文原文；本页不是 KnowledgePage，词典要在派发前挂一次。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernAntennaInstallationPage /> }.into_any();
  }
  view! { <pixel::PixelAntennaInstallationPage /> }.into_any()
}
