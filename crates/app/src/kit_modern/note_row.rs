//! 面板脚注行（设计板 `.s9-panel-body` 末尾的 `F.note` 行）：左侧说明 + 右侧徽标。
//!
//! 速查页每张面板底部都要交代「数据来自哪个常量 / 口径是什么」，有的还要挂
//! 「静态数据」「无需后端」两个徽标。这行只有一份版式：说明吃剩余宽度、徽标靠右，
//! 窄屏折成两行时说明在上。

use leptos::prelude::*;

#[component]
pub fn ModernNoteRow(
  /// 与上方表格之间画一条分隔线（表格最后一行没有底边时用）。
  #[prop(optional)]
  bordered: bool,
  /// 右侧的徽标组。
  #[prop(optional)]
  aside: Option<ViewFn>,
  /// 说明文字（调用方给 `md-muted md-sm` 之类的字形）。
  children: Children,
) -> impl IntoView {
  view! {
    <div class="md-note-row" data-bordered=bordered.to_string()>
      {children()}
      {aside.map(|a| view! { <span class="md-note-row-aside">{a.run()}</span> })}
    </div>
  }
}
