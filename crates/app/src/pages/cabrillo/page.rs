use leptos::prelude::*;

use super::{modern::ModernCabrilloPage, pixel::PixelCabrilloPage};
use crate::util::set_title;

/// 两套皮肤都渲染 core 的中文原文，在派发之前统一挂载译文词典。
#[component]
pub fn CabrilloPage() -> impl IntoView {
  set_title("shell.cabrillo-logs");
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <ModernCabrilloPage /> }.into_any();
  }
  view! { <PixelCabrilloPage /> }.into_any()
}
