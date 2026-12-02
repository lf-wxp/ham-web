//! 「更多」目录面板里的一个入口（`menu.rs` 分块挂载时逐个调用）。

use ham_web_core::registry::Module;
use leptos::prelude::*;

use crate::data::core_text_tracked;

/// 一个目录入口：图标 + 页面名，点击交给 `follow`（先收起面板、画完这一帧再导航）。
pub(super) fn menu_item(
  m: &'static Module,
  follow: Callback<(web_sys::MouseEvent, &'static str)>,
  current: bool,
) -> impl IntoView {
  let href = m.nav_href();
  view! {
    <a
      class="md-menu-item"
      href=href
      aria-current=current.then_some("page")
      on:click=move |ev| follow.run((ev, href))
    >
      <span class="md-menu-path">{href}</span>
      <span class="md-menu-name">{move || core_text_tracked(m.title)}</span>
      {current.then(|| view! { <span class="md-menu-flag">{move || crate::i18n::t("shell.current")}</span> })}
    </a>
  }
}
