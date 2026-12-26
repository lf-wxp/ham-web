//! 闪卡刷题页入口：按皮肤派发到现代风 / 像素风视图。

use leptos::prelude::*;

use super::modern::ModernFlashcardsPage;
use super::pixel::PixelFlashcardsPage;
use super::state::FlashState;
use crate::util::set_title;

/// 闪卡刷题页。
#[component]
pub fn FlashcardsPage() -> impl IntoView {
  set_title("shell.flashcards");
  let state = FlashState::new();
  if crate::kit::is_modern_at_mount() {
    return view! { <ModernFlashcardsPage state=state /> }.into_any();
  }
  view! { <PixelFlashcardsPage state=state /> }.into_any()
}
