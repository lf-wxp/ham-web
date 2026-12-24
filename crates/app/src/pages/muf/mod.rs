//! 传播预测与最佳工作频率速查：24 小时开窗矩阵、点对点预测与概念 / 建议速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_muf` 落成 S9「传播预测台」
//! （`modern/`：页头频率闸门 → 01 开窗矩阵 → 02 点对点 → 03 概念 → 04 波段建议）；
//! 像素风保留旧版「页头 + 24 小时热力卡 + 点对点卡 + 核心概念 + 波段建议」（`pixel/`）。
//! 两套共用 `ham_web_core::muf` / `voacap` 的原文与本地计算；本页不写存档，只有
//! `/api/solar`（可选）与 `/api/voacap`（按需）两条网络路径。

mod heat;
mod modern;
mod p2p;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 传播预测页。
#[component]
pub fn MufPage() -> impl IntoView {
  set_title("shell.propagation-forecast");
  if crate::kit::is_modern_at_mount() {
    // 像素风视图自己挂词典；现代风页头不经过 KnowledgePage，需要在这里订阅。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernMufPage /> }.into_any();
  }
  view! { <pixel::PixelMufPage /> }.into_any()
}
