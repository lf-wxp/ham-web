//! DXCC 稀有度榜单（`/most-wanted`）：Most Wanted 实时榜、稀有度概念与本地猎取清单。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_most_wanted` 落成 S9「稀有度判读台」
//! （RARITY BOARD，`modern/`：页头三档阶梯样本 → 4 项读数 → 01 实时稀有榜 →
//! 02 猎取清单 → 03 读法与策略）；像素风保留旧版「实时榜 + 稀有度概念 + 通联进度追踪 +
//! 追台策略」四块（`pixel/`）。两套共用 `ham_web_core::most_wanted` 的原文、三档元数据
//! 与派生计数；两套皮肤都渲染 `crates/core` 的中文原文，知识库词典在派发前挂一次。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// DXCC 稀有度榜单页。
#[component]
pub fn MostWantedPage() -> impl IntoView {
  set_title("shell.dxcc-most-wanted");
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernMostWantedPage /> }.into_any();
  }
  view! { <pixel::PixelMostWantedPage /> }.into_any()
}
