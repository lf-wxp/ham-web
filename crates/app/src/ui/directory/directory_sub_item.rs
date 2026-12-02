//! 目录子项（叶子）。不可展开的目录行也用它，不再另做一套侧栏按钮。

use leptos::prelude::*;

use super::directory_label::directory_label;
use crate::cn::cn;
use crate::ui::control::TextValue;

#[component]
pub fn DirectorySubItem(
  #[prop(into)] label: TextValue,
  #[prop(optional, into)] tip: Option<TextValue>,
  #[prop(optional, into)] leading_class: Option<String>,
  #[prop(optional)] count: Option<Signal<usize>>,
  /// 行尾的短注（工具档位这类，不是数字）。
  #[prop(optional, into)]
  meta: Option<TextValue>,
  #[prop(optional, into)] active: Signal<bool>,
  #[prop(optional, into)] disabled: Signal<bool>,
  on_click: Callback<()>,
  #[prop(optional, into)] class: String,
) -> impl IntoView {
  let modern = crate::kit::is_modern_at_mount();
  let class = if modern {
    cn(&["md-dir-sub-item", &class])
  } else {
    cn(&[
      "flex w-full items-center gap-2 px-2 py-1.5 text-left text-xs text-muted-foreground hover:bg-accent hover:text-foreground aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground",
      &class,
    ])
  };
  let class = move || {
    if disabled.get() {
      cn(&[&class, "pointer-events-none opacity-50"])
    } else {
      class.clone()
    }
  };
  view! {
    <button
      type="button"
      data-slot="directory-sub-item"
      class=class
      aria-current=move || active.get().then_some("true")
      disabled=move || disabled.get()
      on:click=move |_| on_click.run(())
    >
      {directory_label(modern, label, tip, leading_class, count, meta)}
    </button>
  }
}
