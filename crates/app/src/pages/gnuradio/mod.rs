//! SDR 硬件与 GNU Radio 速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_gnuradio` 落成 S9「接收链工作台」
//! （`modern/`：页头三档计数与接线板 → 01 选型架 3 条类型栏与 6 条机型 →
//! 02 流图台示例画布与 5 个概念积木 → 03 上手链 4 站）；像素风保留旧版
//! 「页头 + 硬件表 + 概念网格 + 要点列表」（`pixel.rs`）。
//! 数据口径两套共用 `ham_web_core::gnuradio::{SDR_HARDWARE, GNU_RADIO_CONCEPTS,
//! GNU_RADIO_TIPS}` 及派生元数据：静态编译期常量，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// SDR 硬件与 GNU Radio 页。
#[component]
pub fn GnuradioPage() -> impl IntoView {
  set_title("shell.sdr-gnu-radio");
  // 两套皮肤都渲染 `crates/core` 的中文原文（`kt_tracked`），译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernGnuradioPage /> }.into_any();
  }
  view! { <pixel::PixelGnuradioPage /> }.into_any()
}
