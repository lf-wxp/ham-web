use leptos::prelude::*;

use crate::ui::TextValue;

/// morse 练习页的大圆键外壳：试听键（点击）与长按发报键（按下 / 松开）共用。
///
/// 现代风用 `.md-morse-key`（S9 圆形电键：76 / 84 / 108px，按住橙实底、播放蓝环）；
/// 像素风用 `pxl-btn pxl-btn-primary`（硬阴影、悬停上抬、按下下沉，内框逐帧闪烁）。
/// 两套皮肤只共用这一份按住 / 松开与键盘 Enter / 空格拍发逻辑，不各写一套。
///
/// 仍是原生 `<button>`：长按发报要 `pointerdown` / `pointerup` / `pointerleave` 一组事件，
/// `Button` 没有这条通道（见 `docs/ui/pixel.md` §10.3）。
#[component]
pub(super) fn MorseKey(
  /// 尺寸类（像素风 `size-16` / `size-20` / `h-28 w-28`；现代风 `md-morse-key--send`）。
  class: &'static str,
  /// 正在播放 / 正在按住。
  #[prop(into)]
  active: Signal<bool>,
  #[prop(optional, into)] aria_label: Option<TextValue>,
  /// 点击（试听键用）。
  #[prop(optional, into)]
  on_click: Option<Callback<()>>,
  /// 按下（发报键用）；传了它，按钮同时禁掉浏览器的触摸手势，避免长按被当成滚动。
  #[prop(optional, into)]
  on_down: Option<Callback<()>>,
  /// 松开 / 离开 / 取消（发报键用）。
  #[prop(optional, into)]
  on_up: Option<Callback<()>>,
  children: Children,
) -> impl IntoView {
  let modern = crate::kit::is_modern_at_mount();
  let run = move |cb: Option<Callback<()>>| {
    if let Some(cb) = cb {
      cb.run(());
    }
  };
  let key = move |ev: &web_sys::KeyboardEvent| ev.key();
  view! {
    <button
      type="button"
      data-slot="morse-key"
      data-state=move || if active.get() { "active" } else { "idle" }
      aria-label=move || aria_label.as_ref().map(TextValue::get)
      // 只有长按发报键需要禁掉浏览器手势：`None` 时不输出 `style`，别留一个空属性。
      style=move || on_down.is_some().then_some("touch-action: none;")
      class=if modern {
        format!("md-morse-key select-none {class}")
      } else {
        format!("pxl-btn pxl-btn-primary relative select-none {class}")
      }
      on:click=move |_| run(on_click)
      on:pointerdown=move |_| run(on_down)
      on:pointerup=move |_| run(on_up)
      on:pointerleave=move |_| run(on_up)
      on:pointercancel=move |_| run(on_up)
      on:focusout=move |_| run(on_up)
      on:keydown=move |ev: web_sys::KeyboardEvent| {
        if on_down.is_some() && matches!(key(&ev).as_str(), "Enter" | " ") {
          if ev.repeat() {
            return;
          }
          ev.prevent_default();
          run(on_down);
        }
      }
      on:keyup=move |ev: web_sys::KeyboardEvent| {
        if on_down.is_some() && matches!(key(&ev).as_str(), "Enter" | " ") {
          ev.prevent_default();
          run(on_up);
        }
      }
    >
      {move || {
        (!modern && active.get()).then(|| {
          view! { <span class="pxl-blink pointer-events-none absolute inset-1 border-2 border-primary-foreground"></span> }
        })
      }}
      {children()}
    </button>
  }
}
