//! 弹层的关闭键：`Dialog` / `Sheet` 的右上角，以及抽屉自带标题栏里的那一颗。
//!
//! 现代风是设计板的 32×32 关闭键（`md-dialog-close`），像素风是 `pxl-btn-destructive` 小方块。
//! 过去 `Dialog`、`Sheet`、`ModernDialog`、`ModernMenuDrawer`、`ModernAnswerCard`、`ModernMenu`
//! 各写了一份（类名、图标、悬停反馈各不相同），统一收在这里。

use leptos::prelude::*;

use crate::cn::cn;
use crate::icons::{Icon, IconKind};

use super::control::TextValue;

/// 关闭键。`class` 给定位（`absolute top-3 right-3`）；放在标题栏 flex 行里时不用传。
#[component]
pub fn CloseButton(
  on_click: Callback<()>,
  /// 无障碍名称；默认「关闭」。有更具体的说法（「关闭菜单」）才传。
  #[prop(optional, into)]
  label: Option<TextValue>,
  #[prop(optional, into)] class: String,
  /// 随弹层写上 `data-state`，退场动画期间与面板同步。
  #[prop(optional, into)]
  state: Option<Signal<&'static str>>,
) -> impl IntoView {
  let modern = crate::kit::is_modern_at_mount();
  let label = label.unwrap_or_else(|| TextValue::i18n("log.close"));
  let base = if modern {
    "md-dialog-close"
  } else {
    "pxl-btn pxl-btn-destructive size-8 px-0 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5"
  };
  view! {
    <button
      type="button"
      data-slot="dialog-close"
      data-state=move || state.map(|s| s.get())
      class=cn(&[base, &class])
      aria-label=move || label.get()
      on:click=move |_| on_click.run(())
    >
      <Icon kind=IconKind::X />
    </button>
  }
}
