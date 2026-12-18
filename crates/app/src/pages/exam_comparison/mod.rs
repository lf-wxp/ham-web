//! 多国题库对照：中国 / 美国 / 英国三套认证体系的结构对照与官方入口。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_exam_comparison` 落成「三体系对照台」
//! （`modern/`）；像素风保留原三张体系卡片与三列表格（`pixel.rs`）。
//! 数据口径两套共用 `ham_web_core::exam_comparison::SYSTEMS`：编译期静态数据，
//! 没有请求、存储、搜索、筛选与写操作。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 多国题库对照页。
#[component]
pub fn ExamComparisonPage() -> impl IntoView {
  set_title("knowledge.exam-comparison");
  // 本页渲染 `crates/core` 的中文原文（`kt_tracked`），译文词典要自己挂一次拉取，
  // 否则以英文 / 西语直接打开本页时词典永远不来、这些文案停在中文。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernExamComparison /> }.into_any();
  }
  view! { <pixel::PixelExamComparison /> }.into_any()
}
