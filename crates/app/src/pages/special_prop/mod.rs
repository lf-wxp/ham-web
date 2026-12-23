//! 特殊传播方式速查：EME、流星余迹、极光、对流层散射等。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_special_prop` 落成 S9「三层路径图版」
//! （`modern/`：页头三层分层仪 → 01 地外·电离层·对流层三组六卡）；像素风保留旧版
//! 「页头 + 一张三列表格」（`pixel.rs`）。数据口径两套共用 `ham_web_core::special_prop`
//! 的编译期常量与呈现派生元数据，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 特殊传播方式页。
#[component]
pub fn SpecialPropPage() -> impl IntoView {
  set_title("shell.special-propagation-title");
  if crate::kit::is_modern_at_mount() {
    // 像素风视图走 KnowledgePage 外壳，由外壳挂词典；现代风页头不经过 KnowledgePage，需要在这里订阅。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernSpecialPropPage /> }.into_any();
  }
  view! { <pixel::PixelSpecialPropPage /> }.into_any()
}
