//! 频率协调速查：IARU 分区差异、协调层级、申请与干扰处理流程。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_coordination` 落成 S9「协调台」
//! （`modern/`：页头协调链 → 01 概念台 9 条 → 02 层级梯 5 层 → 03 区际矩阵
//! 6 波段 × 3 区 → 04 三条流程与交接条 → 05 要点与边界）；像素风保留旧版
//! 「页头 + 7 张同构内容卡」（`pixel.rs`）。数据口径两套共用
//! `ham_web_core::coordination` 的 7 组常量与派生元数据：静态编译期常量，
//! 不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 频率协调页。
#[component]
pub fn CoordinationPage() -> impl IntoView {
  set_title("knowledge.frequency-coordination");
  if crate::kit::is_modern_at_mount() {
    // 像素风视图经 `KnowledgePage` 挂词典；现代风自带页头，需要在这里订阅。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernCoordinationPage /> }.into_any();
  }
  view! { <pixel::PixelCoordinationPage /> }.into_any()
}
