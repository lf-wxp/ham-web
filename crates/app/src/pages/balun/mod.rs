//! 巴伦与不平衡变压器速查：平衡-不平衡转换、阻抗变换与共模抑制。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_balun` 落成 S9「巴伦选型台」
//! （`modern/`：页头转换示意 + 4 项读数 → 01 类型判读 → 02 阻抗比与用途 →
//! 03 绕制与选型）；像素风保留旧版三段卡片（`pixel.rs`）。数据口径两套共用
//! `ham_web_core::balun::{BALUN_CONCEPTS, BALUN_RATIOS, BALUN_TIPS}` 及派生元数据：
//! 编译期静态数据，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 巴伦与不平衡变压器页。
#[component]
pub fn BalunPage() -> impl IntoView {
  set_title("knowledge.baluns-and-ununs");
  if crate::kit::is_modern_at_mount() {
    // 现代风页头不经过 KnowledgePage，且页面渲染 crates/core 的中文原文，需要在这里订阅词典。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernBalunPage /> }.into_any();
  }
  view! { <pixel::PixelBalunPage /> }.into_any()
}
