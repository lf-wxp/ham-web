//! A/B/C 类操作证权限对比。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_license_classes` 落成「操作证阶梯」
//! （`modern/`）；像素风保留原四列表与三张清单卡（`pixel.rs`）。
//! 数据口径两套共用 `ham_web_core::reference::LICENSE_CLASSES` 与
//! `ham_web_core::license_classes::{CLASS_USAGE, BAND_PERMISSIONS, CLASS_TIPS}`：
//! 静态编译期常量，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// A/B/C 类操作证权限页。
#[component]
pub fn LicenseClassesPage() -> impl IntoView {
  set_title("shell.a-b-c-license");
  // 本页渲染 `crates/core` 的中文原文（`kt_tracked`），译文词典要自己挂一次拉取，
  // 否则以英文 / 西语直接打开本页时词典永远不来、这些文案停在中文。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernLicenseClassesPage /> }.into_any();
  }
  view! { <pixel::PixelLicenseClassesPage /> }.into_any()
}
