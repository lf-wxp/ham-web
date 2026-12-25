//! 仪器面板与现代风内容卡共用正文，标题、锚点和操作区仍由各自的外壳负责。

use leptos::prelude::*;

#[component]
pub fn ModernPanelBody(
  #[prop(optional)] flush: bool,
  /// 表单、读数等纵排内容使用统一的块间距，局部密度可由 `class` 覆盖。
  #[prop(optional)]
  stack: bool,
  #[prop(optional, into)] class: String,
  children: Children,
) -> impl IntoView {
  let class = if class.is_empty() {
    "md-panel-body".to_owned()
  } else {
    crate::cn::cn(&["md-panel-body", &class])
  };
  view! {
    <div
      class=class
      data-flush=flush.then_some("true")
      data-stack=stack.then_some("true")
    >
      {children()}
    </div>
  }
}
