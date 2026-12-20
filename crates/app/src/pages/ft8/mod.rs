//! FT8 / FT4 弱信号数字模式操作速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_ft8` 落成 S9「时隙台」
//! （`modern/`：页头 60 秒盘 → 主时基 UTC + FT8 / FT4 两条 60 秒带 → QSO 序列台 →
//! 双模式盘 → 频段尺 + 开台四检）；像素风保留旧版「页头 + 时隙钟 + 练习 + 三块卡片」
//! （`pixel.rs`）。数据口径两套共用 `ham_web_core::{ft8, slot_clock, ft8_practice}`：
//! 静态常量与本机时钟，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// FT8 / FT4 页。
#[component]
pub fn Ft8Page() -> impl IntoView {
  set_title("shell.ft8-ft4");
  // 两套皮肤都渲染 `crates/core` 的中文原文（`kt_tracked`），译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernFt8Page /> }.into_any();
  }
  view! { <pixel::PixelFt8Page /> }.into_any()
}
