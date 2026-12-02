//! [`Button`](super::Button) 与 [`ButtonLink`](super::ButtonLink) 共用的装饰：
//! 像素风指示灯、现代风右端箭头 / 左侧 TX 灯。
//!
//! 两个组件元素不同（`<button>` / `<a>`）但视觉必须一致，装饰逻辑只在这里写一次。

use leptos::prelude::*;

use super::led::{Led, LedState, LedTone};

/// 现代风右端单线箭头的 `data-arrow` 属性值。像素风不画箭头。
#[must_use]
pub(super) fn arrow_attr(arrow: bool) -> Option<&'static str> {
  (arrow && crate::kit::is_modern_at_mount()).then_some("")
}

/// 现代风主按钮左侧的 7px TX 指示灯。
#[must_use]
pub(super) fn tx_lamp(tx: bool) -> Option<impl IntoView + use<>> {
  (tx && crate::kit::is_modern_at_mount())
    .then(|| view! { <i class="md-tx-lamp" aria-hidden="true"></i> })
}

/// 像素风按键里的指示灯。`busy` 时是琥珀灯闪（像素风的「忙」不是转圈）；
/// 现代风没有指示灯，永远是 `None`。
#[must_use]
pub(super) fn pixel_lamp(
  led: Option<LedTone>,
  led_on: Signal<bool>,
  busy: bool,
) -> Option<impl IntoView + use<>> {
  (!crate::kit::is_modern_at_mount() && (led.is_some() || busy)).then(|| {
    let tone = if busy {
      LedTone::Warn
    } else {
      led.unwrap_or(LedTone::Rx)
    };
    let state = if busy {
      LedState::Blink
    } else {
      LedState::lit(led_on.get())
    };
    view! { <Led tone=tone state=state small=true /> }
  })
}
