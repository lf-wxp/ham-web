//! 数字模式：业余无线电数字语音与数据模式速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `knowledge` 落成 S9「模式图谱」
//! （`modern/`：页头类型分族 → 共用 5Hz–20kHz 对数尺的 19 条模式图谱 →
//! 7 张按用途选模式的索引卡）；像素风保留旧版四列表与用途清单（`pixel.rs`）。
//! 数据口径两套共用 `ham_web_core::modes::{DIGITAL_MODES, DIGITAL_USAGE}`：
//! 静态编译期常量，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 数字模式页。
#[component]
pub fn ModesPage() -> impl IntoView {
  set_title("shell.digital-modes");
  // 本页渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取（本页不是 `KnowledgePage`）。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernModesPage /> }.into_any();
  }
  view! { <pixel::PixelModesPage /> }.into_any()
}
