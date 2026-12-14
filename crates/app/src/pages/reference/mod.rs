//! 考试速查：操作证权限、分区号、RST 信号报告、发射类别标识、
//! 50Ω 电平换算、功率与 dBm 对照、单位前缀、通联英语短句。
//!
//! 页面入口只做风格派发：现代风按设计板 `docs/design/modern/s9/src/pages/reference.js` 落地
//! （`modern_page.rs` 与各面板组件），像素风保留原单列布局（`pixel_page.rs`）。
//! 两套 DOM 不共享结构，数据口径共享 `crates/core` 的 `reference` 常量。

mod area_cells;
mod areas_panel;
mod emission_panel;
mod levels_panel;
mod licence_panel;
mod modern_page;
mod phrases_panel;
mod pixel_page;
mod prefixes_panel;
mod rst_panel;
mod sources_panel;
mod tab;

use leptos::prelude::*;

use crate::util::set_title;

/// 考试速查页。
#[component]
pub fn ReferencePage() -> impl IntoView {
  set_title("shell.exam-reference-title");
  // 分区号与省名、各表正文都是知识库里的中文原文（`crates/core` 的数据表），译文按模块维护；
  // 本页不是 `KnowledgePage`，译文要自己挂一次，否则英文 / 西语界面里这些表仍是中文。
  crate::data::use_knowledge_i18n();

  if crate::kit::is_modern_at_mount() {
    return view! { <modern_page::ModernReferencePage /> }.into_any();
  }
  view! { <pixel_page::PixelReferencePage /> }.into_any()
}
