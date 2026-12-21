//! SSTV 慢扫描电视速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_sstv` 落成 S9「显影台」
//! （`modern/`：页头接收屏 + 四概念索引 → 扫描解剖 4 张图示卡 →
//! 0–270 秒共用模式尺 + 8 条模式 → 波段梯 5 个频率 / 接收条 4 条要点）；
//! 像素风保留旧版「页头 + 核心概念网格 + 常用频率网格 + 8 行模式表 +
//! 操作要点列表」（`pixel.rs`）。
//! 数据口径两套共用 `ham_web_core::sstv::{SSTV_CONCEPTS, SSTV_FREQS, SSTV_MODES, SSTV_TIPS}`
//! 及其派生元数据：静态编译期常量，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// SSTV 慢扫描电视页。
#[component]
pub fn SstvPage() -> impl IntoView {
  set_title("shell.sstv");
  // 两套皮肤都渲染 `crates/core` 的中文原文（`kt_tracked`），译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernSstvPage /> }.into_any();
  }
  view! { <pixel::PixelSstvPage /> }.into_any()
}
