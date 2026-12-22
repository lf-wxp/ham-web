//! 无线电传播与电离层速查：电离层分层、传播方式、关键概念与低频段要点。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_propagation` 落成 S9「电离层剖面台」
//! （`modern/`：页头剖面仪 → 01 剖面 F2 → D → 02 四条路径 → 03 概念索引 →
//! 04 低频段窗口）；像素风保留旧版「页头 + 四张同构列表卡」（`pixel.rs`）。
//! 数据口径两套共用 `ham_web_core::propagation` 的编译期常量与呈现派生元数据，
//! 不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 传播与电离层页。
#[component]
pub fn PropagationPage() -> impl IntoView {
  set_title("shell.propagation");
  if crate::kit::is_modern_at_mount() {
    // 像素风视图自己挂词典；现代风页头不经过 KnowledgePage，需要在这里订阅。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernPropagationPage /> }.into_any();
  }
  view! { <pixel::PixelPropagationPage /> }.into_any()
}
