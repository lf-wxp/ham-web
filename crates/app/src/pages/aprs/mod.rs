//! APRS 自动位置报告系统速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_aprs` 落成 S9「台站报告链」
//! （`modern/`：页头台站链 → 报告链 APRS 导语 + 4 节点 → 频率台频率尺 + 4 张频点卡 →
//! 用法台 4 张带形态图标的用法卡）；像素风保留旧版「页头 + 概念 / 频率 / 用途三张双列卡」
//! （`pixel.rs`）。
//! 数据口径两套共用 `ham_web_core::aprs::{APRS_CONCEPTS, APRS_FREQS, APRS_USES}`
//! 及派生元数据：静态编译期常量，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// APRS 自动位置报告系统页。
#[component]
pub fn AprsPage() -> impl IntoView {
  set_title("APRS");
  // 两套皮肤都渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取（本页不是 `KnowledgePage`）。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernAprsPage /> }.into_any();
  }
  view! { <pixel::PixelAprsPage /> }.into_any()
}
