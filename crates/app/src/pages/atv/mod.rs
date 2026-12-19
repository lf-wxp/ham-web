//! 业余电视 ATV / DATV 速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_atv` 落成 S9「图像台」
//! （`modern/`：页头监视器测试卡 + 三形态索引 → 三张 16:9 形态屏 →
//! 带宽 / 码率与频段两把尺 → 开台清单）；像素风保留旧版概念与类型、
//! 操作要点两张清单卡（`pixel.rs`）。数据口径两套共用
//! `ham_web_core::atv::{ATV_CONCEPTS, ATV_TIPS}`：静态编译期常量，
//! 不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 业余电视页。
#[component]
pub fn AtvPage() -> impl IntoView {
  set_title("shell.amateur-tv-title");
  if crate::kit::is_modern_at_mount() {
    // 像素风由 KnowledgePage 挂载词典，只有独立的现代风视图需要自己订阅。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernAtvPage /> }.into_any();
  }
  view! { <pixel::PixelAtvPage /> }.into_any()
}
