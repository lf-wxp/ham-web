//! 通联实务速查（`/operating`）：通联流程、日志字段、QSL 卡片、中继台使用、接地与防雷。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_operating` 落成 S9「通联工序台」
//! （QSO RUN SHEET，`modern/`：页头工序单 → 01 四拍流程 → 02 日志张 + 03 QSL 卡面 →
//! 04 中继台 + 05 接地防雷）；像素风保留旧版「五个卡片：三张字段表 + 两组圆点要点」
//! （`pixel.rs`）。两套共用 `ham_web_core::operating::{CONTACT_STEPS, LOG_FIELDS,
//! QSL_FIELDS, REPEATER_TIPS, GROUNDING_TIPS}` 与呈现元数据；页头不经过 `KnowledgePage`，
//! 知识库词典在派发前挂一次（`data::use_knowledge_i18n`）。

mod field_list;
mod modern;
mod pixel;
mod tip_list;

use leptos::prelude::*;

use crate::util::set_title;

/// 通联实务页。
#[component]
pub fn OperatingPage() -> impl IntoView {
  set_title("shell.operating-practice");
  // 两套皮肤都渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernOperatingPage /> }.into_any();
  }
  view! { <pixel::PixelOperatingPage /> }.into_any()
}
