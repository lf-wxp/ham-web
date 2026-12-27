//! 天线调试实操速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_antenna_tuning` 落成 S9「调谐台」
//! （`modern/`：页头扫频示意 + 4 项读数 → 01 调试流程（四步闭环）→ 02 调试要点（测量条件卡））；
//! 像素风保留旧版「页头 + 调试步骤 + 调试要点」（`pixel.rs`）。
//! 两套共用 `ham_web_core::antenna_tuning::{TUNING_STEPS, TUNING_TIPS}`；
//! 知识库词典各挂一次：现代风在 `modern/page.rs`，像素风走 `KnowledgePage` 外壳。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 天线调试页。
#[component]
pub fn AntennaTuningPage() -> impl IntoView {
  set_title("shell.antenna-tuning");
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernAntennaTuningPage /> }.into_any();
  }
  view! { <pixel::PixelAntennaTuningPage /> }.into_any()
}
