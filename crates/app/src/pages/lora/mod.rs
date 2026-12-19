//! LoRa / Meshtastic / AREDN 专题：三种数据网络技术的入门与国内合规口径。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_lora` 落成 S9「数据网身份梯」
//! （`modern/`：页头三种数据网身份梯 → 身份三读（LoRa / Meshtastic / AREDN）→
//! 调制台（SF / BW / CR 三旋钮 + SF7–SF12 阶梯 + 低速率优化）→
//! 频段与法律身份（嵌套 ISM 子段的频段尺 + 4 张执照卡）→ 5 条要点）；
//! 像素风保留旧版 6 条概念 + 2 张表 + 5 条要点（`pixel.rs`）。数据口径两套共用
//! `ham_web_core::lora_knowledge::{LORA_CONCEPTS, LORA_PARAMS, LORA_COMPLIANCE, LORA_TIPS}`：
//! 静态编译期常量，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// LoRa / Meshtastic / AREDN 页。
#[component]
pub fn LoraPage() -> impl IntoView {
  set_title("knowledge.lora-meshtastic-aredn");
  if crate::kit::is_modern_at_mount() {
    // 像素风由 KnowledgePage 挂载词典，只有独立的现代风视图需要自己订阅。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernLoraPage /> }.into_any();
  }
  view! { <pixel::PixelLoraPage /> }.into_any()
}
