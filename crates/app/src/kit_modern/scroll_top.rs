//! 返回顶部浮动按钮（现代风）。
//!
//! 长页面滚过阈值后出现；点一下回到页首。桌面贴右下 24px；窄屏贴左下，与右下角那颗
//! 可被用户拖动的页内目录按钮（`.md-drawer-fab`）分居两侧 —— 不靠「抬高一截」躲它。
//! 目前只有工具页用。
//!
//! 为什么不用滚动驱动的入场动画：按钮只在「过不过阈值」两种状态间切换，`display` 一档
//! 足够；滚动监听只读 `scroll_y`，不触发重排，也不参与页面滚动条的高度计算。
//!
//! 固定层走 `<Portal>`：既有约定是「新增固定层一律 Portal」，同时避开页面容器的裁剪与
//! 层叠上下文（`.md-page` 的 `container-type` 并不改变 `fixed` 后代的包含块，见
//! `docs/ui/modern.md` §3）。
//!
//! 按钮会随滚动归位而隐藏（`display: none`），隐藏时若仍持有焦点（点击，或键盘
//! PageUp / Home 滚回阈值以下），焦点会随之掉到 `body`；两条路径都把焦点交给
//! 页面的主标题，键盘 / 读屏用户回到页首后从头开始读。

use leptos::portal::Portal;
use leptos::prelude::*;
use send_wrapper::SendWrapper;
use wasm_bindgen::JsCast;
use wasm_bindgen::closure::Closure;

use crate::i18n::t;
use crate::ui::{Button, Variant};

use super::{MIcon, ModernIcon};

/// 滚动超过这个距离（px）才显示按钮。
const THRESHOLD: f64 = 640.0;

/// 把焦点交给页面的第一个主标题（没有就不动）。
///
/// 标题本身不可聚焦：补一个 `tabindex="-1"`，只供代码聚焦，不进 Tab 序。
fn focus_page_start() {
  let Some(heading) = crate::util::document()
    .query_selector("[data-page-head] h1, main h1")
    .ok()
    .flatten()
    .and_then(|el| el.dyn_into::<web_sys::HtmlElement>().ok())
  else {
    return;
  };
  if heading.get_attribute("tabindex").is_none() {
    let _ = heading.set_attribute("tabindex", "-1");
  }
  // 不在这里抢滚动：返回页首由 `to_top` 的平滑滚动负责，聚焦只负责把焦点交回标题。
  crate::util::focus_without_scroll(&heading);
}

/// 返回顶部按钮是否持有焦点（藏掉它之前要查一次：按钮带着焦点被 `display: none`，
/// 焦点会掉到 `body`，键盘用户要从头 Tab）。
fn button_holds_focus() -> bool {
  crate::util::document()
    .active_element()
    .is_some_and(|el| el.closest(".md-scroll-top").ok().flatten().is_some())
}

#[component]
pub fn ModernScrollTop() -> impl IntoView {
  let visible = RwSignal::new(false);

  Effect::new(move |_| {
    let Some(window) = web_sys::window() else {
      return;
    };
    visible.set(window.scroll_y().unwrap_or(0.0) > THRESHOLD);

    let on_scroll = Closure::<dyn Fn()>::new(move || {
      let y = web_sys::window()
        .and_then(|w| w.scroll_y().ok())
        .unwrap_or(0.0);
      let next = y > THRESHOLD;
      // 每个滚动事件都 set 会让视图跟着事件频率重跑；只在跨过阈值时通知。
      if visible.try_get_untracked() == Some(!next) {
        visible.try_set(next);
        // 键盘滚动（PageUp / Home）也会把按钮藏掉：按钮若仍持焦点，与点击路径
        // 一样交给页面主标题，键盘用户回到页首后从头读。
        if !next && button_holds_focus() {
          focus_page_start();
        }
      }
    });
    let _ = window.add_event_listener_with_callback("scroll", on_scroll.as_ref().unchecked_ref());

    let handle = SendWrapper::new((window, on_scroll));
    on_cleanup(move || {
      let (window, on_scroll) = handle.take();
      let _ =
        window.remove_event_listener_with_callback("scroll", on_scroll.as_ref().unchecked_ref());
      drop(on_scroll);
    });
  });

  let to_top = move || {
    if let Some(window) = web_sys::window() {
      window.scroll_to_with_x_and_y(0.0, 0.0);
    }
    focus_page_start();
    // 不在这里直接藏按钮：平滑滚动途中每个 scroll 事件仍会读到 `y > THRESHOLD`，
    // 立刻置 false 会让监听器把按钮重新显示出来；交给滚动监听在越过阈值时藏。
  };

  view! {
    <Portal>
      <div class="md-scroll-top print-hide" data-visible=move || visible.get().then_some("true")>
        <Button
          variant=Variant::Ghost
          on_click=Callback::new(move |_| to_top())
          aria_label=Signal::derive(move || t("common.back-to-top"))
          title=Signal::derive(move || t("common.back-to-top"))
        >
          <ModernIcon kind=MIcon::ArrowUp />
        </Button>
      </div>
    </Portal>
  }
}
