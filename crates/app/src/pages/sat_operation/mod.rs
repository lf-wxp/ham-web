//! 卫星通联操作速查（`/sat-operation`）：FM 中继与线性转发器的完整 QSO 流程。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_sat_operation` 落成 S9「过境通联台」
//! （PASS QSO DECK，`modern/`：页头过境窗 → 航前条 → 5 项读数 → 01 六拍 →
//! 02 倒置镜像台 → 03 多普勒方向屏 → 04 通联礼仪）；像素风保留旧版「浅色说明卡 +
//! 四组清单」（`pixel.rs`）。两套共用 `ham_web_core::sat_operation::{FM_STEPS,
//! INVERT_RULES, DOPPLER_TIPS, SAT_ETIQUETTE}` 与呈现元数据；两套都渲染 core 的中文原文，
//! 知识库词典在派发前挂一次（`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 卫星通联操作页。
#[component]
pub fn SatOperationPage() -> impl IntoView {
  set_title("knowledge.satellite-operating");
  // 两套皮肤都渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernSatOperationPage /> }.into_any();
  }
  view! { <pixel::PixelSatOperationPage /> }.into_any()
}
