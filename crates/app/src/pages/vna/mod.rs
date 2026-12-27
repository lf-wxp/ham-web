//! VNA 矢量网络分析仪速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_vna` 落成 S9「扫频台」
//! （`modern/`：页头双端口测试台 + 四步读法索引 → 4 项读数 → 01 参数屏 →
//! 02 校准门 → 03 测量四法 → 04 对象册）；像素风保留旧版「核心概念 + 测量流程 +
//! 常见测量对象」（`pixel.rs`）。两套共用 `ham_web_core::vna::{VNA_CONCEPTS,
//! VNA_STEPS, VNA_USES}`；现代风页头不经过 `KnowledgePage`，知识库词典在派发前挂一次
//! （`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// VNA 矢量网络分析仪页。
#[component]
pub fn VnaPage() -> impl IntoView {
  set_title("knowledge.vna-vector-network-analyzer");
  if crate::kit::is_modern_at_mount() {
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernVnaPage /> }.into_any();
  }
  view! { <pixel::PixelVnaPage /> }.into_any()
}
