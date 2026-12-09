//! [`TableRow`]：表格行（`<tr>`）。

use leptos::prelude::*;

use crate::cn::cn;

/// 表格行。行悬停 / 过渡在 `.pxl-table tbody tr` 统一给，调用点用 `class`
/// 覆盖特殊行的强调（如汇总行）。
#[component]
pub fn TableRow(
  /// 选中行：现代风在首列内侧画 3px 蓝轨（设计板 `data-row` 的当前行）。
  /// 传信号时只改属性、不重建行 —— 行里有按钮时，重建会让键盘焦点丢失。
  #[prop(optional, into)]
  selected: Signal<bool>,
  /// 点行 / 键盘回车时的动作；传了才可聚焦并可点。
  #[prop(optional, into)]
  on_click: Option<Callback<()>>,
  #[prop(optional, into)] class: String,
  children: Children,
) -> impl IntoView {
  view! {
    <tr
      data-slot="table-row"
      data-selected=move || selected.get().then_some("true")
      tabindex=on_click.is_some().then_some("0")
      class=cn(&[&class, if on_click.is_some() { "cursor-pointer" } else { "" }])
      on:click=move |_| {
        if let Some(cb) = on_click {
          cb.run(());
        }
      }
      on:keydown=move |ev: web_sys::KeyboardEvent| {
        if let Some(cb) = on_click
          && (ev.key() == "Enter" || ev.key() == " ")
        {
          ev.prevent_default();
          cb.run(());
        }
      }
    >
      {children()}
    </tr>
  }
}
