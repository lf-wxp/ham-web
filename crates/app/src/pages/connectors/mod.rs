//! 线材与连接器速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_connectors` 落成 S9「连接工作台」
//! （`modern/`：页头接头剖面 + 安装五步速览 → 4 项读数 → 01 接头册 → 02 电缆册 →
//! 03 工艺台 → 04 故障台）；像素风保留旧版「两张表 + 三段要点」（`pixel.rs`）。
//! 两套共用 `ham_web_core::connectors::{CONNECTORS, CABLES, SELECTION_TIPS, INSTALL_TIPS, FAULTS}`；
//! 现代风页头不经过 `KnowledgePage`，知识库词典在派发前挂一次（`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 线材与连接器页。
#[component]
pub fn ConnectorsPage() -> impl IntoView {
  set_title("knowledge.cables-and-connectors");
  if crate::kit::is_modern_at_mount() {
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernConnectorsPage /> }.into_any();
  }
  view! { <pixel::PixelConnectorsPage /> }.into_any()
}
