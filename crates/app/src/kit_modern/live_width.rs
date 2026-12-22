//! 观察一个块元素的当前内容宽度（px），供页头示意 SVG 按宽度重绘。
//!
//! 只订阅宽度变化：重绘会改变 SVG 高度，ResizeObserver 随之再次回调，但宽度没变时
//! 不写信号，避免来回触发。`ResizeObserver` 临时不可用时退回 window resize 兜底。

use std::cell::Cell;
use std::rc::Rc;

use leptos::html;
use leptos::prelude::*;
use send_wrapper::SendWrapper;
use wasm_bindgen::JsCast;
use wasm_bindgen::prelude::Closure;
use web_sys::ResizeObserver;

type Watcher = SendWrapper<Option<(ResizeObserver, Closure<dyn FnMut(js_sys::Array)>)>>;

/// 返回元素当前内容宽度（初始 0，挂载后由首次测量填入）。
pub fn use_box_width(node: NodeRef<html::Div>) -> RwSignal<f64> {
  let width = RwSignal::new(0.0_f64);
  Effect::new(move |_| {
    let Some(el) = node.get() else {
      return;
    };
    let last = Rc::new(Cell::new(-1.0_f64));
    let apply = {
      let el = el.clone();
      let last = Rc::clone(&last);
      move || {
        let next = f64::from(el.client_width());
        if last.get() < 0.0 || (next - last.get()).abs() > 0.25 {
          last.set(next);
          // 节点卸载后信号可能已释放，用 try_set 静默退出。
          let _ = width.try_set(next);
        }
      }
    };
    apply();

    let observer_cb = {
      let apply = apply.clone();
      Closure::<dyn FnMut(js_sys::Array)>::new(move |_entries: js_sys::Array| apply())
    };
    if let Ok(observer) =
      ResizeObserver::new(observer_cb.as_ref().unchecked_ref::<js_sys::Function>())
    {
      observer.observe(&el);
      let keep: Watcher = SendWrapper::new(Some((observer, observer_cb)));
      on_cleanup(move || {
        if let Some((observer, _cb)) = keep.take() {
          observer.disconnect();
        }
      });
    } else {
      let handle = window_event_listener(leptos::ev::resize, move |_| apply());
      on_cleanup(move || handle.remove());
    }
  });
  width
}
