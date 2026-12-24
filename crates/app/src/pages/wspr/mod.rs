//! WSPR 弱信号传播报告速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_wspr` 落成 S9「mW 链路台」
//! （`modern/`：页头 1 mW 链路仪 → 01 三概念链 → 02 报告链四站 → 03 功率下限 + 四行要点）；
//! 像素风保留旧版「页头 + 核心概念 + 使用要点」（`pixel.rs`）。数据口径两套共用
//! `ham_web_core::wspr` 的编译期常量与呈现派生元数据，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// WSPR 弱信号传播报告页。
#[component]
pub fn WsprPage() -> impl IntoView {
  set_title("shell.wspr");
  if crate::kit::is_modern_at_mount() {
    // 像素风视图走 KnowledgePage 外壳，由外壳挂词典；现代风页头不经过 KnowledgePage，需要在这里订阅。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernWsprPage /> }.into_any();
  }
  view! { <pixel::PixelWsprPage /> }.into_any()
}
