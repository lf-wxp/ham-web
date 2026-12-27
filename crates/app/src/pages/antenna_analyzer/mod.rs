//! 天线分析仪与史密斯圆图速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_antenna_analyzer` 落成 S9「分析仪测量台」
//! （`modern/`：页头史密斯盘 + 四档读法索引 → 4 项读数 → 01 三张仪表卡 →
//! 02 大圆图与四概念 → 03 扫频与四应用 → 04 四行测量条件）；像素风保留旧版
//! 「工具表 + 圆图概念 + 测量应用 + 使用要点」（`pixel.rs`）。
//! 两套共用 `ham_web_core::antenna_analyzer::{ANALYZER_TOOLS, SMITH_CONCEPTS,
//! ANALYZER_USES, ANALYZER_TIPS}`；现代风页头不经过 `KnowledgePage`，
//! 知识库词典在派发前挂一次（`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 天线分析仪与史密斯圆图页。
#[component]
pub fn AntennaAnalyzerPage() -> impl IntoView {
  set_title("shell.antenna-analyzers-title");
  if crate::kit::is_modern_at_mount() {
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernAntennaAnalyzerPage /> }.into_any();
  }
  view! { <pixel::PixelAntennaAnalyzerPage /> }.into_any()
}
