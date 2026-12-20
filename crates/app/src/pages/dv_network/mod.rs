//! 数字语音组网速查：D-STAR / DMR / System Fusion / FreeDMR 与模拟中继联网。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_dv_network` 落成 S9「组网台」
//! （`modern/`：页头两族分列 → 数字语音网络 4 跳链路 + 4 张网络卡 →
//! DMR 机理 60 ms 帧条 + 3 条机理 + 三级 Tier 竖梯 → 数字族接入要点 4 条 →
//! 模拟中继联网 4 跳链路 + 3 张网关卡 → 模拟族联网接入要点 5 条）；
//! 像素风保留旧版两张表 + 概念 + 两列要点（`pixel.rs`）。
//! 数据口径两套共用 `ham_web_core::dv_network::{DV_NETWORKS, DMR_BASICS,
//! DV_NETWORK_TIPS, ANALOG_LINKS, ANALOG_LINK_TIPS}`：静态编译期常量，
//! 不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 数字语音组网页。
#[component]
pub fn DvNetworkPage() -> impl IntoView {
  set_title("shell.digital-voice");
  if crate::kit::is_modern_at_mount() {
    // 像素风由 KnowledgePage 挂载词典，只有独立的现代风视图需要自己订阅。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernDvNetworkPage /> }.into_any();
  }
  view! { <pixel::PixelDvNetworkPage /> }.into_any()
}
