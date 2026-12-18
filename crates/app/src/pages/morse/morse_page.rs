//! 莫尔斯电码页的根组件：设标题、挂知识库词典、提供播放设置，再按皮肤派发。
//!
//! 现代风走 [`super::modern::ModernMorsePage`]（S9 电键台）；像素风走
//! [`super::pixel::PixelMorsePage`]（原卡片与 Tabs 版式）。

use leptos::prelude::*;

use crate::morse_settings::provide_morse_settings;
use crate::util::set_title;

use super::modern::ModernMorsePage;
use super::pixel::PixelMorsePage;

#[component]
pub fn MorsePage() -> impl IntoView {
  set_title("shell.morse-code");
  // 本页渲染 `crates/core` 的中文原文（`kt_tracked`），译文词典要自己挂一次拉取，
  // 否则以英文 / 西语直接打开本页时词典永远不来、这些文案停在中文。
  crate::data::use_knowledge_i18n();
  provide_morse_settings();

  if crate::kit::is_modern_at_mount() {
    return view! { <ModernMorsePage /> }.into_any();
  }
  view! { <PixelMorsePage /> }.into_any()
}
