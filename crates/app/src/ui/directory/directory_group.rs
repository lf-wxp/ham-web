//! 目录分组标题。

use leptos::prelude::*;

use crate::ui::control::TextValue;

#[component]
pub fn DirectoryGroup(
  #[prop(into)] label: TextValue,
  #[prop(optional, into)] class: String,
  children: Children,
) -> impl IntoView {
  let modern = crate::kit::is_modern_at_mount();
  view! {
    <div data-slot="directory-group" class=class>
      <p class=if modern { "md-dir-group-label" } else { "pxl-label px-2 pt-2 pb-1 text-xs text-muted-foreground" }>
        {move || label.get()}
      </p>
      {children()}
    </div>
  }
}
