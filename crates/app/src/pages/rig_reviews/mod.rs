//! 设备评测文章（`/rig-reviews`）：固定模板「测试条件 → 指标实测 → 主观评价 → 适用人群 → 结论」。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_rig_reviews` 落成 S9「评测档案台」
//! （REVIEW DOSSIER，`modern/`：页头实测覆盖盘 + 三条口径 → 4 项读数 →
//! 00 评测索引 → 01 五份档案 → 02 指标名词表）；像素风保留旧版「页头 + 五张长卡 +
//! 名词表」（`pixel.rs`）。两套共用 `ham_web_core::rig_reviews::{RIG_REVIEWS,
//! REVIEW_METRICS, REVIEW_GLOSSARY}` 与 `gear_rx` 实测表；页头不经过 `KnowledgePage`，
//! 知识库词典在派发前挂一次（`data::use_knowledge_i18n`）。

mod condition_row;
mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 设备评测文章页。
#[component]
pub fn RigReviewsPage() -> impl IntoView {
  set_title("knowledge.rig-reviews");
  // 两套皮肤都渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernRigReviewsPage /> }.into_any();
  }
  view! { <pixel::PixelRigReviewsPage /> }.into_any()
}
