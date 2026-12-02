//! 可展开的目录项。

use leptos::prelude::*;

use super::directory_label::directory_label;
use crate::cn::cn;
use crate::icons::{Icon, IconKind};
use crate::ui::control::TextValue;
use crate::util::unique_id;

#[component]
pub fn DirectoryItem(
  #[prop(into)] label: TextValue,
  /// 悬停 / 聚焦时的补充说明。不传则标签本身就是名字。
  #[prop(optional, into)]
  tip: Option<TextValue>,
  /// 标签前的色点类名（`tone::dot` 那一档）。不传则没有色点。
  #[prop(optional, into)]
  leading_class: Option<String>,
  /// 行尾计数。不传则不渲染。
  #[prop(optional)]
  count: Option<Signal<usize>>,
  #[prop(into)] expanded: Signal<bool>,
  #[prop(optional, into)] active: Signal<bool>,
  on_toggle: Callback<()>,
  #[prop(optional, into)] class: String,
  children: ChildrenFn,
) -> impl IntoView {
  let modern = crate::kit::is_modern_at_mount();
  // 子区 id：与 `aria-controls` 配对（全站折叠范式都是 `aria-expanded` + `aria-controls`）。
  let sub_id = unique_id("dir-sub");
  let class = if modern {
    cn(&["md-dir-item", &class])
  } else {
    cn(&[
      "flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-muted-foreground hover:bg-accent hover:text-foreground aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground",
      &class,
    ])
  };
  let sub_class = if modern {
    "md-dir-sub"
  } else {
    "mb-1 ml-4 border-l pl-2"
  };
  view! {
    <div data-slot="directory-item">
      <button
        type="button"
        class=class
        aria-expanded=move || expanded.get().to_string()
        // 折叠时子区没有挂载：此时不指向一个不存在的 id（展开后才写 `aria-controls`）。
        aria-controls={
          let sub_id = sub_id.clone();
          move || expanded.get().then(|| sub_id.clone())
        }
        aria-current=move || active.get().then_some("true")
        on:click=move |_| on_toggle.run(())
      >
        // 展开箭头与全站其它折叠（下拉、解析卡、页头折叠）同一种：向下的 chevron，展开时转 180°。
        <span class=if modern { "md-dir-caret" } else { "shrink-0" } aria-hidden="true">
          <Icon
            kind=IconKind::ChevronDown
            class=Signal::derive(move || {
              cn(&["size-4 transition-transform", if expanded.get() { "rotate-180" } else { "" }])
            })
          />
        </span>
        {directory_label(modern, label, tip, leading_class, count, None)}
      </button>
      {move || {
        let children = children.clone();
        let id = sub_id.clone();
        expanded.get().then(|| {
          view! {
            <div id=id class=sub_class>{children()}</div>
          }
        })
      }}
    </div>
  }
}
