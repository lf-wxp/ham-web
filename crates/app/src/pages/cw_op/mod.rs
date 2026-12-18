//! CW 操作规范与常用缩语：CW 通联中的专用缩语与礼仪。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_cw_operating` 落成「通联四拍」清单
//! （`modern/`）；像素风保留原缩语表与要点卡（`pixel/`）。
//! 数据口径两套共用 `ham_web_core::cw_op::{CW_ABBREVIATIONS, CW_TIPS}`：
//! 静态编译期常量，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// CW 操作页。
#[component]
pub fn CwOpPage() -> impl IntoView {
  set_title("shell.cw-operating");
  // 本页渲染 `crates/core` 的中文原文（`kt_tracked`），译文词典要自己挂一次拉取，
  // 否则以英文 / 西语直接打开本页时词典永远不来、这些文案停在中文。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernCwOpPage /> }.into_any();
  }
  view! { <pixel::PixelCwOpPage /> }.into_any()
}
