//! 设备评测与选购（`/gear`）：精选机型库 + 按用途加权的六轴雷达图与参数对比。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_gear` 落成 S9「选机决策台」
//! （RIG DECISION DESK，`modern/`：页头机型矩阵 + 4 项读数 → 01 八张用途卡 →
//! 02 三步选机台 → 03 对比台 → 04 实测台账 → 05 页尾要点）；像素风保留旧版
//! 「页头 + 按用途推荐表 + 一张参数对比卡 + 选购要点」（`pixel.rs`）。两套共用
//! `ham_web_core::{gear, gear_rx, gear_score, gear_user}` 与 `shared.rs` 的文案映射；
//! 页头不经过 `KnowledgePage`，知识库词典在派发前挂一次（`data::use_knowledge_i18n`）。
//!
//! 三类数据各带各的口径，界面上分得清：
//!
//! - 器材库（[`ham_web_core::gear`]）是「公开且稳定的高层次信息」，不写会随批次与渠道
//!   变化的精确参数，价格只给相对档位；
//! - 接收机实测指标（[`ham_web_core::gear_rx`]）来自 Rob Sherwood 的实测表，带出处与
//!   核对日期，**只在他测过的机型上有值**，其余留空；
//! - 加权得分与雷达图（[`ham_web_core::gear_score`]）是把上面两者按用途折算成 0–100，
//!   缺数据的轴跳过，依据不足时只说明、不给分。
//!
//! 用户自己录的实测值（[`ham_web_core::gear_user`]）只存本地（`gear-measurements`），
//! 输入期间由草稿信号驱动回显 —— 细节见现代风 `modern/state.rs` 与像素风 `drafts` 的注释。

mod modern;
mod pixel;
mod radar;
mod score_row;
mod shared;

use leptos::prelude::*;

use crate::util::set_title;

/// 设备评测与选购页。
#[component]
pub fn GearPage() -> impl IntoView {
  set_title("knowledge.gear-reviews-buying-guide");
  // 两套皮肤都渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernGearPage /> }.into_any();
  }
  view! { <pixel::PixelGearPage /> }.into_any()
}
