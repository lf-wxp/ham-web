//! 目录容器。

use leptos::prelude::*;

use crate::cn::cn;
use crate::ui::control::TextValue;

#[component]
pub fn Directory(
  #[prop(optional, into)] aria_label: Option<TextValue>,
  /// 不要卡片外壳（页面侧栏 / 抽屉里外层已经有面板时用）。
  #[prop(optional)]
  bare: bool,
  #[prop(optional, into)] class: String,
  children: Children,
) -> impl IntoView {
  let modern = crate::kit::is_modern_at_mount();
  let class = if modern {
    if bare {
      cn(&["md-dir md-dir-bare", &class])
    } else {
      cn(&["md-dir", &class])
    }
  } else if bare {
    cn(&["flex flex-col gap-0.5", &class])
  } else {
    cn(&["pxl-card border bg-card", &class])
  };
  let body = if modern {
    "md-dir-body"
  } else if bare {
    ""
  } else {
    "p-1"
  };
  view! {
    <nav
      aria-label=move || aria_label.as_ref().map(TextValue::get)
      data-slot="directory"
      class=class
    >
      <div class=body>{children()}</div>
    </nav>
  }
}
