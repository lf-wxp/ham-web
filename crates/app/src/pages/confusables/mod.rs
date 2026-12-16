//! 易混淆概念辨析：考试高频易混点速查 + 判断题主动回忆练习。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_confusables` 落成「索引 + 连续辨析册 +
//! 判断台 / 本轮读数 / 完成态」（`modern/`）；像素风保留原卡片 + 通用判断题卡
//! （`pixel/`）。数据口径两套共用 `ham_web_core::confusables::{CONFUSABLES,
//! CONFUSABLE_QUIZ}`：静态编译期常量，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 易混淆概念辨析页。
#[component]
pub fn ConfusablesPage() -> impl IntoView {
  set_title("exam.confusing-concepts");
  // 本页渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取（本页不是 `KnowledgePage`）。
  crate::data::use_knowledge_i18n();

  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernConfusables /> }.into_any();
  }
  view! { <pixel::PixelConfusablesPage /> }.into_any()
}
