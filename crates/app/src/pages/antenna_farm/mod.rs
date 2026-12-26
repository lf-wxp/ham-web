//! 天线农场规划速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_antenna_farm` 落成 S9「台站总图」
//! （`modern/`：页头台站总图 + 4 项读数 → 01 三段规划台账 → 02 四张实践要点卡）；
//! 像素风保留旧版「页头 + 规划要素 + 实践要点」（`pixel.rs`）。
//! 两套共用 `ham_web_core::antenna_farm::{FARM_FACTORS, FARM_TIPS}`；
//! 知识库词典各挂一次：现代风在 `modern/page.rs`，像素风走 `KnowledgePage` 外壳。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 天线农场规划页。
#[component]
pub fn AntennaFarmPage() -> impl IntoView {
  set_title("shell.antenna-farms-title");
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernAntennaFarmPage /> }.into_any();
  }
  view! { <pixel::PixelAntennaFarmPage /> }.into_any()
}
