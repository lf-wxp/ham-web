//! 页头右栏：四题索引（四个专题的题号 / 题名与范围 / 键读数）。

use leptos::prelude::*;

use super::index::AtpIndex;

#[component]
pub(super) fn AtpHeadSide() -> impl IntoView {
  view! { <AtpIndex /> }
}
