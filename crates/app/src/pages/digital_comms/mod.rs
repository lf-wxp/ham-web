//! 数字通信原理速查：比特如何经调制、编码与同步在无线信道中传输。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_digital_comms` 落成 S9「数字链路台」
//! （`modern/`：页头星座监看 → 4 组概念对读 → 按每符号比特 1→4 排成阶梯的
//! 7 条调制方式 → 香农通栏 + 2×2 的 5 条公式与方向图 → 检错 / 纠错 / 抗突发
//! 三族 7 条编码 → 短帧 / 长积分两组的 5 个弱信号协议 → 发端 4 + 收端 2 的数字
//! 链路 → 5 条编号要点）；像素风保留旧版 7 个区块（`pixel.rs`）。数据口径两套
//! 共用 `ham_web_core::digital_comms::{DIGITAL_CONCEPTS, DIGITAL_SCHEMES,
//! DIGITAL_FORMULAS, CHANNEL_CODING, WEAK_SIGNAL_PROTOCOLS, DIGITAL_STEPS,
//! DIGITAL_TIPS}`：静态编译期常量，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 数字通信原理页。
#[component]
pub fn DigitalCommsPage() -> impl IntoView {
  set_title("knowledge.digital-communications");
  if crate::kit::is_modern_at_mount() {
    // 像素风由 KnowledgePage 挂载词典，只有独立的现代风视图需要自己订阅。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernDigitalCommsPage /> }.into_any();
  }
  view! { <pixel::PixelDigitalCommsPage /> }.into_any()
}
