//! 听题模式页入口：按皮肤派发到现代风 / 像素风视图。

use leptos::prelude::*;

use super::modern::ModernListenPage;
use super::pixel::PixelListenPage;
use super::state::ListenState;
use crate::util::set_title;

/// 听题模式页。
#[component]
pub fn ListenPage() -> impl IntoView {
  set_title("shell.listening");
  let state = ListenState::new();
  if crate::kit::is_modern_at_mount() {
    return view! { <ModernListenPage state=state /> }.into_any();
  }
  view! { <PixelListenPage state=state /> }.into_any()
}
