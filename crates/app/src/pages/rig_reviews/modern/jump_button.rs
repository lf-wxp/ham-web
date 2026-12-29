//! 索引「定位」按钮与指标名按钮共用的页内跳转控件。
//!
//! 只触发页面持有的 `on_jump`（滚动 / 聚焦 / 高亮），不改 URL、不筛选、不排序。

use leptos::prelude::*;
use wasm_bindgen::JsCast;

#[component]
pub(super) fn RvwJumpButton(
  /// 目标元素 id（档案锚点或名词锚点）。
  #[prop(into)]
  target: String,
  /// 按钮类名（索引「定位」/ 指标名）。
  class: &'static str,
  /// 读屏名。
  #[prop(into)]
  aria_label: Signal<String>,
  /// 悬停提示（指标名显示释义）。
  #[prop(optional, into)]
  title: Option<Signal<String>>,
  /// 页面统一的跳转回调：返回目标是否存在（命中才给按钮高亮）。
  on_jump: Callback<String, bool>,
  children: Children,
) -> impl IntoView {
  let click_target = target.clone();
  view! {
    <button
      type="button"
      class=class
      data-act="rvw-jump"
      data-target=target
      aria-label=move || aria_label.get()
      title=move || title.as_ref().map(|text| text.get())
      on:click=move |ev| {
        let clicked = ev
          .current_target()
          .and_then(|node| node.dyn_ref::<web_sys::Element>().cloned());
        // 先在回调里清旧标记并点亮目标，再把高亮落到被点的按钮上：顺序反了会被 clear_marks 抹掉。
        if on_jump.run(click_target.clone())
          && let Some(el) = clicked
        {
          let _ = el.set_attribute("data-hit", "1");
        }
      }
    >
      {children()}
    </button>
  }
}
