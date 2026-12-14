//! 学习统计：练习 / 考试 / 错题 / 收藏 / 日志 / 打卡 / DXCC 的统计总览。
//!
//! 页面入口只做风格派发：现代风按设计板 `docs/design/modern/s9/src/pages/progress.js` 落地
//! （`modern_page.rs`），像素风保留原单列布局（`pixel_page.rs`）。两套 DOM 不共享结构，
//! 数据口径共享 `crates/core` 的派生函数。

mod activity_panel;
mod awards_panel;
mod coverage_panel;
mod dxcc_panel;
mod exam_panel;
mod model;
mod modern_page;
mod pixel_page;
mod plan_panel;
mod readiness_panel;
mod weak_panel;
mod weak_topics_panel;
mod week_panel;

use ham_web_core::category_stats::{RateLevel, rate_level};
use leptos::prelude::*;

use crate::ui::ProgressTone;
use crate::util::set_title;

/// 正确率（0–100）的量条语气：档位阈值在 `ham_web_core::category_stats`，这里只映射颜色。
fn rate_tone(percent: f64) -> ProgressTone {
  match rate_level(percent) {
    RateLevel::Low => ProgressTone::Danger,
    RateLevel::Mid => ProgressTone::Gold,
    RateLevel::High => ProgressTone::Green,
  }
}

/// 学习统计页。
#[component]
pub fn ProgressPage() -> impl IntoView {
  set_title("shell.progress");
  // 本页渲染 `crates/core` 的中文原文（`kt_tracked`），译文词典要自己挂一次拉取，
  // 否则以英文 / 西语直接打开本页时词典永远不来、这些文案停在中文。
  crate::data::use_knowledge_i18n();

  if crate::kit::is_modern_at_mount() {
    return modern_page::ModernProgressPage().into_any();
  }
  pixel_page::PixelProgressPage().into_any()
}
