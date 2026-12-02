use leptos::prelude::*;

use crate::cn::cn;

/// 对话框描述。
#[component]
pub fn DialogDescription(
  #[prop(optional, into)] class: String,
  children: Children,
) -> impl IntoView {
  let base = if crate::kit::is_modern_at_mount() {
    "md-dialog-desc"
  } else {
    "text-muted-foreground text-sm"
  };
  view! {
    <p data-slot="dialog-description" class=cn(&[base, &class])>
      {children()}
    </p>
  }
}
