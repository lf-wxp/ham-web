//! 天线理论深化速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_antenna_theory` 落成 S9「天线理论台」
//! （`modern/`：页头理论台 + 四步读法 → 01–04 四节「仪器 + 公式行」）；像素风保留旧版
//! 「页头 + 4 段公式卡」（`pixel.rs`）。两套共用
//! `ham_web_core::antenna_theory::THEORY_SECTIONS`；知识库词典各挂一次：
//! 现代风在 `modern/page.rs`，像素风在 `pixel.rs`。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 天线理论页。
#[component]
pub fn AntennaTheoryPage() -> impl IntoView {
  set_title("knowledge.antenna-theory");
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernAntennaTheoryPage /> }.into_any();
  }
  view! { <pixel::PixelAntennaTheoryPage /> }.into_any()
}
