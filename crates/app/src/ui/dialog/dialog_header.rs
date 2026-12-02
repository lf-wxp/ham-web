use leptos::prelude::*;

/// 对话框头部。
#[component]
pub fn DialogHeader(children: Children) -> impl IntoView {
  let class = if crate::kit::is_modern_at_mount() {
    "md-dialog-head"
  } else {
    "flex flex-col gap-2 text-left"
  };
  view! {
    <div data-slot="dialog-header" class=class>
      {children()}
    </div>
  }
}
