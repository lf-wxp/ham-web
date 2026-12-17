//! 各国 / 地区业余电台呼号前缀速查（结构解析已归到呼号知识总页）。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_prefixes` 落成「大洲索引 + 连续登记册 +
//! 分区测验」（`modern/`）；像素风保留原卡片 + 分区小测（`pixel.rs` + `call_area_quiz.rs`）。
//! 数据口径两套共用 `ham_web_core::prefixes::PREFIX_GROUPS` 与
//! `ham_web_core::reference::CALL_AREAS`：静态编译期常量，不写 URL / 存档 / 网络。

mod call_area_quiz;
mod modern;
mod pixel;
mod quiz;

use leptos::prelude::*;

use crate::util::set_title;

/// 呼号前缀页。
#[component]
pub fn PrefixesPage() -> impl IntoView {
  set_title("shell.callsign-prefixes");
  // 本页自带页头（不是 `KnowledgePage`），译文要自己挂一次，否则大洲、实体与分区名在英文界面仍是中文。
  crate::data::use_knowledge_i18n();

  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernPrefixes /> }.into_any();
  }
  view! { <pixel::PixelPrefixes /> }.into_any()
}
