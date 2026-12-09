//! 目录分组标题。可选的计数画在标题行右端（工具索引的「组内项数」这类）。

use leptos::prelude::*;

use crate::cn::cn;
use crate::ui::control::TextValue;

#[component]
pub fn DirectoryGroup(
  #[prop(into)] label: TextValue,
  /// 标题行右端的计数（设计板 `F.dirGroup` 的组内项数）。不传时标题行与加计数之前完全一样。
  #[prop(optional)]
  count: Option<Signal<usize>>,
  #[prop(optional, into)] class: String,
  children: Children,
) -> impl IntoView {
  let modern = crate::kit::is_modern_at_mount();
  let base = if modern {
    "md-dir-group-label"
  } else {
    "pxl-label px-2 pt-2 pb-1 text-xs text-muted-foreground"
  };
  // 只有带计数时才把标题行改成横排：没有计数的调用方（题库、术语分类等）版式不变。
  let label_class = if count.is_some() {
    cn(&[base, "flex items-center gap-2"])
  } else {
    base.to_owned()
  };
  let count_class = if modern {
    "md-dir-count"
  } else {
    "ml-auto text-xs tabular-nums"
  };
  view! {
    <div data-slot="directory-group" class=class>
      <p class=label_class>
        {move || label.get()}
        {count.map(|n| view! { <span class=count_class>{move || n.get()}</span> })}
      </p>
      {children()}
    </div>
  }
}
