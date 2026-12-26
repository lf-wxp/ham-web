//! 宽表与限高长表的溢出检测：[`Table`](super::Table) 与 [`ScrollRegion`](super::ScrollRegion) 共用。

use leptos::prelude::*;
use send_wrapper::SendWrapper;
use wasm_bindgen::JsCast as _;
use wasm_bindgen::closure::Closure;

/// 观察器与它们引用的闭包必须活到组件卸载；`on_cleanup` 统一断开。
type ScrollHandles = (
  web_sys::ResizeObserver,
  Option<web_sys::MutationObserver>,
  Closure<dyn FnMut()>,
  Option<Closure<dyn FnMut(js_sys::Array)>>,
);

/// 任一方向的内容超出滚动容器的可见范围就需要键盘停靠点。
///
/// 溢出才可聚焦：既保住键盘可达，又不给每张短表加一个多余的 Tab 停靠点。
/// 只观察容器会漏掉限高表增减行、表格列宽变化，以及切换语言后变宽的列表项；
/// 直接子元素还可能在挂载后被替换或追加，所以再用 `MutationObserver` 把新节点并入观察。
///
/// 观察器与它的闭包都要活到组件卸载：`on_load` 里注册的 `on_cleanup` 不在组件 Owner 下，
/// 所以句柄存在 `Rc` 里，由调用方组件体里的 `on_cleanup` 统一释放（本函数必须在组件体内调用）。
/// `on_cleanup` 要求 `Send + Sync`：句柄过不了线程边界（观察器是 JS 对象），
/// 用 `SendWrapper` 声明「只在主线程用」，与 `tooltip` 里的共享气泡同一手法。
pub(super) fn use_scroll_overflow(container: NodeRef<leptos::html::Div>) -> RwSignal<bool> {
  let scrollable = RwSignal::new(false);
  let observer = SendWrapper::new(std::rc::Rc::new(std::cell::RefCell::new(
    None::<ScrollHandles>,
  )));
  {
    let observer = observer.clone();
    container.on_load(move |el| {
      let target = el.clone();
      let sync = move || {
        scrollable.set(
          target.scroll_width() > target.client_width()
            || target.scroll_height() > target.client_height(),
        );
      };
      // 首帧不等异步观察器；内容后续增减也使用同一判据。
      sync();
      let check = Closure::<dyn FnMut()>::new(sync);
      let Ok(ro) = web_sys::ResizeObserver::new(check.as_ref().unchecked_ref()) else {
        return;
      };
      ro.observe(&el);
      let mut child = el.first_element_child();
      while let Some(item) = child {
        ro.observe(&item);
        child = item.next_element_sibling();
      }
      // 直接子元素被替换 / 追加时：停掉被移除节点的观察，把新节点并入观察，并立即重算。
      let mutation_ro = ro.clone();
      let mutation_target = el.clone();
      let check_mutation =
        Closure::<dyn FnMut(js_sys::Array)>::new(move |records: js_sys::Array| {
          for i in 0..records.length() {
            let record: web_sys::MutationRecord = records.get(i).unchecked_into();
            let removed = record.removed_nodes();
            for j in 0..removed.length() {
              if let Some(element) = removed
                .item(j)
                .and_then(|node| node.dyn_into::<web_sys::Element>().ok())
              {
                mutation_ro.unobserve(&element);
              }
            }
          }
          let mut child = mutation_target.first_element_child();
          while let Some(item) = child {
            mutation_ro.observe(&item);
            child = item.next_element_sibling();
          }
          scrollable.set(
            mutation_target.scroll_width() > mutation_target.client_width()
              || mutation_target.scroll_height() > mutation_target.client_height(),
          );
        });
      let mutation =
        web_sys::MutationObserver::new(check_mutation.as_ref().unchecked_ref::<js_sys::Function>())
          .ok();
      if let Some(mo) = mutation.as_ref() {
        let init = web_sys::MutationObserverInit::new();
        init.set_child_list(true);
        let _ = mo.observe_with_options(&el, &init);
      }
      *observer.borrow_mut() = Some((ro, mutation, check, Some(check_mutation)));
    });
  }
  on_cleanup(move || {
    if let Some((ro, mutation, _check, _check_mutation)) = observer.borrow_mut().take() {
      ro.disconnect();
      if let Some(mo) = mutation {
        mo.disconnect();
      }
    }
  });
  scrollable
}
