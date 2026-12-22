//! 常用频率速查：遇险应急、国际信标、呼叫、APRS 与数字模式频率。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_frequencies` 落成 S9「频率台」
//! （`modern/`：页头频点分布 → 01 应急频带 4 个读数 → 02–06 频道台 5 层 24 条 +
//! 信标 ±500 Hz 保护带 + 数字模式读法）；像素风保留旧版「页头 + 六张同构列表卡」
//! （`pixel.rs`）。数据口径两套共用 `ham_web_core::frequencies::FREQ_GROUPS`
//! 与派生元数据：静态编译期常量，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 常用频率页。
#[component]
pub fn FrequenciesPage() -> impl IntoView {
  set_title("shell.common-frequencies");
  if crate::kit::is_modern_at_mount() {
    // 像素风视图自己挂词典；现代风页头不经过 KnowledgePage，需要在这里订阅。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernFrequenciesPage /> }.into_any();
  }
  view! { <pixel::PixelFrequenciesPage /> }.into_any()
}
