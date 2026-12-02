//! 现代风模态框：`ui::Dialog` 的薄封装（标题栏 + 内容区）。
//!
//! 现代风的模态只有一份实现 —— `ui::Dialog`（遮罩、面板、关闭键、入场 / 退场动画、
//! 焦点 / 滚动锁 / Esc 三件套都在那里）。这里只负责 kit 弹层统一的版式：
//! 一个标题栏 + 一块纵向排布的内容区；底部按钮区用 `DialogFooter`。
//!
//! 语义保持：`role="dialog"` + `aria-modal` + 可见标题；点击遮罩与 Esc 关闭。

use leptos::prelude::*;

use crate::ui::{Dialog, DialogBody, DialogHeader, DialogTitle};

#[component]
pub fn ModernDialog(
  open: RwSignal<bool>,
  #[prop(into)] title: Signal<String>,
  /// 是否显示右上角的关闭按钮。
  ///
  /// 「点遮罩 / Esc 就能关」的搜索面板不需要它：多一个 × 只是多一条要解释的路
  /// （与像素风 `ui::Dialog` 的 `show_close=false` 同一条约定）。
  #[prop(optional, default = true)]
  show_close: bool,
  children: ChildrenFn,
) -> impl IntoView {
  let children = StoredValue::new(children);
  view! {
    <Dialog open=open show_close=show_close aria_label=title>
      <DialogHeader>
        <DialogTitle>{move || title.get()}</DialogTitle>
      </DialogHeader>
      <DialogBody class="flex flex-col gap-3.5">{children.with_value(|c| c())}</DialogBody>
    </Dialog>
  }
}
