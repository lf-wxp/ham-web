//! 呼号知识总页：结构、查询、台站类别、分区、斜杠后缀与分区地图。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_callsign` 落成 S9「呼号解剖台」
//! （`modern/`：页头 → 读数带 → 01 解剖条 → 02 解码台 → 03 DX 判读 → 04 参考台账
//! → 05 分区地图 → 06 用法）；像素风保留旧版「呼号解析 + 查询与 DX 判读 + 4 张参考表
//! 加规则 + 分区地图 + 用法」的卡片页面（`pixel.rs`）。数据口径两套共用
//! `ham_web_core::callsign` 等 core 常量与解析结果；页面只负责排版。

mod callsign_lookup;
mod callsign_reference;
mod callsign_structure;
mod dx_facts_block;
mod dx_facts_state;
mod modern;
mod online_lookup;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

#[component]
pub fn CallsignPage() -> impl IntoView {
  // 页面叫「呼号知识」：查询只是其中一块，页头不宜再只提查询。
  // 工具页里的「呼号查询」计算器仍用 `tools.callsign-lookup`。
  set_title("tools.callsign-knowledge");
  if crate::kit::is_modern_at_mount() {
    // 现代风页头不经过 KnowledgePage，且页面渲染 crates/core 的中文原文，需要在这里订阅词典。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernCallsignPage /> }.into_any();
  }
  view! { <pixel::PixelCallsignPage /> }.into_any()
}
