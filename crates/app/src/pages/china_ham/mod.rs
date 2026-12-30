//! 国内业余卫星与 409 MHz 对讲机（`/china-ham`）：希望二号转发器频率表 +
//! 公众对讲机与业余手台的合规区别。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_china_ham` 落成 S9「星地双题台」
//! （ORBIT & GROUND，`modern/`：页头频段归属梯 → 01 概念四读（A 太空段 / B 地面段）→
//! 02 六星转发器台 → 03 双身份证 + 6 维对读 → 04 要点）；像素风保留旧版
//! 「页头 + 4 条概念 + 2 张表 + 4 条要点」（`pixel.rs`）。两套共用
//! `ham_web_core::china_ham::{XW2_TRANSPONDERS, PMR_VS_HAM, CHINA_HAM_CONCEPTS,
//! CHINA_HAM_TIPS}` 与呈现元数据；两套都渲染 core 的中文原文，知识库词典在派发前
//! 挂一次（`data::use_knowledge_i18n`）。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 国内业余卫星与 409 MHz 对讲机页。
#[component]
pub fn ChinaHamPage() -> impl IntoView {
  set_title("knowledge.china-ham");
  // 两套皮肤都渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernChinaHamPage /> }.into_any();
  }
  view! { <pixel::PixelChinaHamPage /> }.into_any()
}
