//! 现代数字模式：JS8Call / FreeDV / VARA / ARDOP / M17。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_modern_digital_modes` 落成 S9「数字链路台」
//! （`modern/`：页头用途分流 → 共用 50Hz–20kHz 对数尺的两路模式台 → 共用底座 → 要点）；
//! 像素风保留旧版概念、对比表与要点清单（`pixel.rs`）。数据口径两套共用
//! `ham_web_core::modern_digital_modes`：静态编译期常量，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 现代数字模式页。
#[component]
pub fn ModernDigitalModesPage() -> impl IntoView {
  set_title("knowledge.modern-digital-modes");
  if crate::kit::is_modern_at_mount() {
    // 像素风由 KnowledgePage 挂载词典，只有独立的现代风视图需要自己订阅。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernDigitalModesPage /> }.into_any();
  }
  view! { <pixel::PixelModernDigitalModesPage /> }.into_any()
}
