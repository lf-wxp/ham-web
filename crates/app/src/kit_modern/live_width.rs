//! 观察一个元素的当前内容尺寸（px），供页头示意与页内示意 SVG 按尺寸重绘。
//!
//! 只观察需要的维度：固定高度监看小图只订阅宽度；页内小图（CSS 高度随断点变化或铺满容器）
//! 需要宽高，viewBox 高度保持设计高度、宽度按盒子宽高比换算。重绘可能改变 SVG 高度，
//! `ResizeObserver` 随之再次回调，但尺寸没变时不写信号，避免来回触发。
//! `ResizeObserver` 临时不可用时退回 window resize 兜底。

use std::cell::Cell;
use std::rc::Rc;

use leptos::html;
use leptos::prelude::*;
use leptos::svg;
use send_wrapper::SendWrapper;
use wasm_bindgen::JsCast;
use wasm_bindgen::prelude::Closure;
use web_sys::ResizeObserver;

type Watcher = SendWrapper<Option<(ResizeObserver, Closure<dyn FnMut(js_sys::Array)>)>>;

fn watch_box(
  el: web_sys::Element,
  width: RwSignal<f64>,
  height: Option<RwSignal<f64>>,
  use_bounding_rect: bool,
) {
  let last = Rc::new(Cell::new((-1.0_f64, -1.0_f64)));
  let apply = {
    let el = el.clone();
    let last = Rc::clone(&last);
    move || {
      let (next_w, next_h) = if use_bounding_rect {
        let rect = el.get_bounding_client_rect();
        (
          rect.width(),
          if height.is_some() { rect.height() } else { 0.0 },
        )
      } else {
        (
          f64::from(el.client_width()),
          if height.is_some() {
            f64::from(el.client_height())
          } else {
            0.0
          },
        )
      };
      let (prev_w, prev_h) = last.get();
      let moved = prev_w < 0.0
        || (next_w - prev_w).abs() > 0.25
        || (height.is_some() && (next_h - prev_h).abs() > 0.25);
      if moved {
        last.set((next_w, next_h));
        // 节点卸载后信号可能已释放，用 try_set 静默退出；宽高同帧一次写入，避免触发两轮重绘。
        batch(|| {
          let _ = width.try_set(next_w);
          if let Some(signal) = &height {
            let _ = signal.try_set(next_h);
          }
        });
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
}

/// 返回块元素当前内容宽度（初始 0，挂载后由首次测量填入）；作为页头示意 SVG 的测量容器。
pub fn use_box_width(node: NodeRef<html::Div>) -> RwSignal<f64> {
  let width = RwSignal::new(0.0_f64);
  Effect::new(move |_| {
    let Some(el) = node.get() else {
      return;
    };
    watch_box(el.unchecked_into::<web_sys::Element>(), width, None, false);
  });
  width
}

/// 返回 SVG 元素自身宽度（初始 0，挂载后由首次测量填入）；固定高度的页头监看小图
/// 直接观察自身，避免包装元素的内距或网格列宽与 SVG 宽度不一致。
pub fn use_svg_width(node: NodeRef<svg::Svg>) -> RwSignal<f64> {
  let width = RwSignal::new(0.0_f64);
  Effect::new(move |_| {
    let Some(el) = node.get() else {
      return;
    };
    watch_box(el.unchecked_into::<web_sys::Element>(), width, None, true);
  });
  width
}

/// 返回 SVG 元素自身宽高（初始 0，挂载后由首次测量填入）；CSS 固定高度或随断点改高的
/// 页内示意小图用宽高比换算 viewBox 宽度，宽高任一变化都重算。
pub fn use_svg_size(node: NodeRef<svg::Svg>) -> (RwSignal<f64>, RwSignal<f64>) {
  let width = RwSignal::new(0.0_f64);
  let height = RwSignal::new(0.0_f64);
  Effect::new(move |_| {
    let Some(el) = node.get() else {
      return;
    };
    watch_box(
      el.unchecked_into::<web_sys::Element>(),
      width,
      Some(height),
      true,
    );
  });
  (width, height)
}
