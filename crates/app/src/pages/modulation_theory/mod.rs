//! 调制理论速查：把信息加载到射频载波上的原理——调幅 / 调频的数学、带宽、
//! 调制指数与解调方式，是理解 SSB / AM / FM 与数字调制的基础。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_modulation` 落成 S9「调制台」
//! （`modern/`：页头载波监看 A / f / φ → 调制链 6 概念 → 按被改变参数分三组的
//! 4 条调制方式 → 4 条带宽公式与频谱示意 → FM 四效应 2×2 → 4 条检波 → 4 条要点）；
//! 像素风保留旧版 6 个区块（`pixel.rs`）。数据口径两套共用
//! `ham_web_core::modulation_theory::{MOD_CONCEPTS, MOD_SCHEMES, MOD_BANDWIDTH,
//! FM_EFFECTS, DEMOD_METHODS, MOD_TIPS}`：静态编译期常量，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 调制理论页。
#[component]
pub fn ModulationTheoryPage() -> impl IntoView {
  set_title("knowledge.modulation-theory");
  if crate::kit::is_modern_at_mount() {
    // 像素风由 KnowledgePage 挂载词典，只有独立的现代风视图需要自己订阅。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernModulationTheoryPage /> }.into_any();
  }
  view! { <pixel::PixelModulationTheoryPage /> }.into_any()
}
