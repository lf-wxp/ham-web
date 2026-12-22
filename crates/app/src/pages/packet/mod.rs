//! Packet Radio 分组无线电速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_packet` 落成 S9「分组装配台」
//! （`modern/`：页头帧预览 → 协议栈 Packet / AX.25 两卡 + AX.25 帧 7 格帧带 →
//! 台站链 KISS / TNC / Digipeater → 速率台 300 / 1200 / 9600 档位 + Bell 202 / G3RUH 两卡 →
//! 应用载荷 APRS / Packet BBS / Winlink 三卡 → 操作纪律 4 条）；像素风保留旧版
//! 「页头 + 核心概念 / 典型应用 / 操作要点三张列表卡」（`pixel.rs`）。
//! 数据口径两套共用 `ham_web_core::packet::{PACKET_CONCEPTS, PACKET_APPS, PACKET_TIPS}`
//! 及派生元数据：静态编译期常量，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// Packet Radio 分组无线电页。
#[component]
pub fn PacketPage() -> impl IntoView {
  set_title("shell.packet-radio");
  if crate::kit::is_modern_at_mount() {
    // 像素风由 KnowledgePage 挂载词典，只有自带页头的现代风需要自行订阅。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernPacketPage /> }.into_any();
  }
  view! { <pixel::PixelPacketPage /> }.into_any()
}
