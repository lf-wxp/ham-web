use leptos::prelude::*;

/// 对话框底部按钮区。
#[component]
pub fn DialogFooter(children: Children) -> impl IntoView {
  let class = if crate::kit::is_modern_at_mount() {
    "md-dialog-foot"
  } else {
    "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end shrink-0"
  };
  view! {
    <div data-slot="dialog-footer" class=class>
      {children()}
    </div>
  }
}
