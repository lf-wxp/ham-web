//! 闯关地图：每个一级分类是一关，按顺序逐关解锁，通关给 1–3 格信号。
//!
//! 与 `/practice`（自由练习）的分工：练习页是「想练什么练什么」，地图是「有序推进 + 反馈」。
//! 两者共用同一套作答记录，所以在地图里答错的题照样进错题本、在练习里答对的题照样涨经验。
//!
//! 页面入口只做风格派发：现代风按设计板 `docs/design/modern/s9/src/pages/quest.js` 重画
//! （`modern_page.rs`），像素风保留原来的单列布局（`pixel_page.rs`）。数据口径共享 `model`。
//!
//! 目录名不叫 `map`：`pages/map/` 已经是世界地图（灰线 / DXCC）共用的绘制模块。

use leptos::prelude::*;

use crate::util::set_title;

/// 闯关地图。
#[component]
pub fn QuestMapPage() -> impl IntoView {
  set_title("rpg.quest-map");
  if crate::kit::is_modern_at_mount() {
    return super::modern_page::ModernQuestMapPage().into_any();
  }
  super::pixel_page::PixelQuestMapPage().into_any()
}
