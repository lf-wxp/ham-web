//! 滤波器与双工器（`/filters`）：低通、高通、带通、陷波器、双工器与晶体滤波器速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_filters` 落成 S9「滤波台」（`modern/`：
//! 页头六格响应矩阵 + 三步读法 → 4 项读数 → 01 器件类型（频率门 3 + 专用 3，
//! 六张通阻曲线卡）→ 02 选用要点（4 / 6 覆盖条 + 四张场景卡））；像素风保留旧版
//! 「器件类型表 + 选用要点清单」（`pixel.rs`）。两套共用 `ham_web_core::filters::{FILTER_TYPES,
//! FILTER_TIPS}`；现代风页头不经过 `KnowledgePage`，知识库词典在派发前挂一次
//! （`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 滤波器与双工器页。
#[component]
pub fn FiltersPage() -> impl IntoView {
  set_title("shell.filters-duplexers");
  if crate::kit::is_modern_at_mount() {
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernFiltersPage /> }.into_any();
  }
  view! { <pixel::PixelFiltersPage /> }.into_any()
}
