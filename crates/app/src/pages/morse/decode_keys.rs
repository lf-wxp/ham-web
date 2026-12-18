//! 两套皮肤共享快捷键的作用域，隐藏的训练器不能截走其他控件的按键。

use leptos::prelude::*;

pub(super) fn use_decode_keys(
  active: Signal<bool>,
  play: impl Fn() + 'static,
  next: impl Fn() + 'static,
  choose: impl Fn(usize) -> bool + 'static,
) {
  let handle = window_event_listener(leptos::ev::keydown, move |ev| {
    if ev.default_prevented()
      || !active.get_untracked()
      || crate::shortcuts::modal_is_open()
      || crate::shortcuts::blocks_page_keys(ev.target())
    {
      return;
    }
    match ev.key().as_str() {
      " " => play(),
      "ArrowRight" => next(),
      key @ ("1" | "2" | "3" | "4") if choose(usize::from(key.as_bytes()[0] - b'1')) => {}
      _ => return,
    }
    ev.prevent_default();
  });
  // window 比路由的 Owner 活得久；丢弃句柄不会自动解绑。
  on_cleanup(move || handle.remove());
}
