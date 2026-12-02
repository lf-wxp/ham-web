//! 独立浮层：一个触发器 + 一块内容面板，不依赖 Select 的选项引擎。
//!
//! 适合「点一下看一小段说明 / 快捷操作」；需要键盘游标、选项列表时仍用
//! [`Select`](super::Select)。外观与开合行为全部复用 [`popover`] 基座：面板类名走
//! [`popover::panel_class`]，像素风由 [`popover::use_anchored_panel`] 落位
//! （`fixed`，不会被 `Dialog` 这类 `overflow-hidden` 祖先裁掉），
//! 遮罩点击走 [`popover::swallow`]，焦点移出容器由 [`popover::close_on_focus_leave`] 收起。

use leptos::prelude::*;

use crate::util::unique_id;

use super::button::Button;
use super::control::TextValue;
use super::popover;

#[component]
pub fn Popover(
  /// 触发器文案。
  #[prop(into)]
  label: TextValue,
  /// 面板的无障碍名称。
  #[prop(optional, into)]
  aria_label: Option<TextValue>,
  children: Children,
) -> impl IntoView {
  let open = RwSignal::new(false);
  let mounted = crate::presence::use_presence(open).visible;
  crate::focus::use_escape_close(open);
  let panel_id = unique_id("popover-panel");
  let state = crate::presence::state_attr(open);
  let inert = crate::presence::inert_attr(open);
  let hidden = crate::presence::aria_hidden_attr(open);
  let root_ref = NodeRef::<leptos::html::Div>::new();
  let trigger_ref = NodeRef::<leptos::html::Button>::new();
  let panel_ref = NodeRef::<leptos::html::Div>::new();
  // 像素风面板是 `fixed`，位置由基座按触发器量出来（现代风返回 None，走 CSS 定位）。
  let panel_style = popover::use_anchored_panel(open, trigger_ref, panel_ref, false);

  view! {
    // 外层容器是「触发器 + 面板」共同的定位祖先：焦点离开它才收起（同 `Select`）。
    // `inline-block` 收缩到按钮宽度：面板的 `w-full` 因此贴住触发器，不铺满父级整行。
    <div
      class="relative inline-block"
      node_ref=root_ref
      on:focusout=popover::close_on_focus_leave(open, root_ref)
    >
      <Button
        variant=super::Variant::Outline
        node_ref=trigger_ref
        aria_expanded=Signal::derive(move || open.get())
        aria_controls=panel_id.clone()
        on_click=Callback::new(move |_| open.update(|o| *o = !*o))
      >
        {move || label.get()}
      </Button>
      <div class:hidden=move || !mounted.get()>
        <div
          class=popover::overlay_class()
          data-state=state
          inert=inert
          aria-hidden=hidden
          on:click=move |e: web_sys::MouseEvent| {
            popover::swallow(&e);
            open.set(false);
          }
        ></div>
        <div
          id=panel_id.clone()
          node_ref=panel_ref
          // 非模态浮层不宣称 `role="dialog"`（dialog 语义要求可访问名称 + 焦点移入，
          // 这里两者都没有，读屏也不会进入播报）。用 `region` 表达「与触发器关联的一块内容」，
          // 关联靠触发器的 `aria-expanded` + `aria-controls`。
          role="region"
          aria-label=move || aria_label.as_ref().map(TextValue::get)
          data-state=state
          inert=inert
          aria-hidden=hidden
          class=popover::panel_class("min-w-[12rem] p-2")
          style=move || panel_style.get()
        >
          {children()}
        </div>
      </div>
    </div>
  }
}
