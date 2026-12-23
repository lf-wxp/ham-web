//! 极光通信速查：高纬地区利用极光区电离增强完成 VHF/UHF 通联。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_aurora` 落成 S9「极光椭圆台」
//! （`modern/`：页头极光椭圆与 Kp 刻度 → 01 六概念卡 → 02 四行波段台 →
//! 03 四判据卡与判读链 → 04 五行操作要点）；像素风保留旧版「核心概念 +
//! 三列表格 + 预测与监测 + 操作要点」（`pixel.rs`）。数据口径两套共用
//! `ham_web_core::aurora` 的编译期常量与呈现派生元数据，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 极光通信页。
#[component]
pub fn AuroraPage() -> impl IntoView {
  set_title("knowledge.aurora-communication");
  if crate::kit::is_modern_at_mount() {
    // 像素风视图走 KnowledgePage 外壳，由外壳挂词典；现代风页头不经过 KnowledgePage，需要在这里订阅。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernAuroraPage /> }.into_any();
  }
  view! { <pixel::PixelAuroraPage /> }.into_any()
}
