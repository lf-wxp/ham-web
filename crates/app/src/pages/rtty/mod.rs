//! RTTY 与 PSK31 传统数据模式速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_rtty` 落成 S9「电传台」
//! （`modern/`：页头双通道监看 → 0–70 波特共用速度尺 + 5 条模式 → 波段梯 5 个频率 +
//! 操作纸条 4 条）；像素风保留旧版「页头 + 模式要点表 + 常用频率网格 + 操作要点列表」
//! （`pixel.rs`）。
//! 数据口径两套共用 `ham_web_core::rtty::{RTTY_MODES, RTTY_FREQS, RTTY_TIPS}` 及其
//! 派生元数据：静态编译期常量，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// RTTY / PSK31 页。
#[component]
pub fn RttyPage() -> impl IntoView {
  set_title("shell.rtty-psk31");
  // 两套皮肤都渲染 `crates/core` 的中文原文（`kt_tracked`），译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernRttyPage /> }.into_any();
  }
  view! { <pixel::PixelRttyPage /> }.into_any()
}
