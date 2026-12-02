use leptos::portal::Portal;
use leptos::prelude::*;

use crate::cn::cn;
use crate::focus::{use_escape_close, use_modal_focus};
use crate::presence::{aria_hidden_attr, inert_attr, state_attr};
use crate::ui::{CloseButton, TextValue};

/// 右侧抽屉（答题卡、设置、目录、分类）。
///
/// 现代风抽屉壳只有这一份：Portal、遮罩、焦点 / 滚动锁 / Esc、关闭键、进出场动画都在这里，
/// 设置 / 目录 / 答题卡 / 分类抽屉只提供内容与（可选的）标题栏。
///
/// - `title` 给了就画标准标题栏（标题 + 关闭键）。**只有现代风画标题栏**：像素风抽屉的标题由调用方
///   在 `children` 里自己写（`sheet-header`），`title` 在那里只充当无障碍名；标题栏要放别的东西（两行标题、状态词）时
///   不传 `title`、`show_close=false`，在 `children` 里自己写 `md-sheet-head`，关闭键用 [`CloseButton`]；
/// - `aria_label` 是对话框的无障碍名（默认取 `title`）；
/// - `anchored`：现代风顶栏下锚定的目录面板（桌面 / 平板从顶栏下展开）；
/// - `class` / `panel_class`：现代风根 / 面板的附加类（`md-settings-sheet`、`md-sheet-wide`、`md-menu-panel`）。
#[component]
pub fn Sheet(
  open: RwSignal<bool>,
  #[prop(optional, into)] title: Option<TextValue>,
  #[prop(optional, into)] aria_label: Option<TextValue>,
  #[prop(optional)] anchored: bool,
  #[prop(optional, into)] class: String,
  #[prop(optional, into)] panel_class: String,
  #[prop(optional, default = true)] show_close: bool,
  children: ChildrenFn,
) -> impl IntoView {
  let modern = crate::kit::is_modern_at_mount();
  let mounted = crate::presence::use_presence(open).visible;
  // 模态三件套（焦点 / 滚动锁 / Esc）走共享实现：`check-structure` 的 C7.8 守着。
  use_modal_focus(open);
  crate::overlay::use_scroll_lock(open);
  use_escape_close(open);
  let backdrop = crate::kit_modern::Backdrop::new(open);
  let state = state_attr(open);
  let inert = inert_attr(open);
  let hidden = aria_hidden_attr(open);
  let name = aria_label.or_else(|| title.clone());
  let title = StoredValue::new(title);
  let name = StoredValue::new(name);
  let root_class = cn(&["md-sheet data-[state=closed]:pointer-events-none", &class]);
  let panel_cls = cn(&[
    "md-sheet-panel data-[state=closed]:pointer-events-none",
    &panel_class,
  ]);
  move || {
    mounted.get().then(|| {
      let children = children.clone();
      let has_title = title.with_value(Option::is_some);
      let root_class = root_class.clone();
      let panel_cls = panel_cls.clone();
      if modern {
        view! {
          <Portal>
            <div
              data-slot="sheet-overlay"
              data-state=state
              data-anchored=anchored.then_some("true")
              inert=inert
              aria-hidden=hidden
              class=root_class.clone()
              // 只认「按下与抬起都落在遮罩本身」的点击，不在面板上 `stop_propagation`：
              // 后者会把路由的全局 click 拦截与按压反馈一起挡掉（见 `kit_modern/backdrop.rs`）。
              on:pointerdown=backdrop.on_pointerdown()
              on:click=backdrop.on_click()
            >
              <div
                data-modal-root=""
                role="dialog"
                aria-modal="true"
                tabindex="-1"
                data-slot="sheet-content"
                data-state=state
                inert=inert
                aria-hidden=hidden
                aria-label=move || name.with_value(|n| n.as_ref().map(TextValue::get))
                class=panel_cls.clone()
              >
                {title
                  .get_value()
                  .map(|title| {
                    view! {
                      <div class="md-sheet-head">
                        <h2 class="md-h2">{move || title.get()}</h2>
                        {show_close
                          .then(|| {
                            view! { <CloseButton on_click=Callback::new(move |()| open.set(false)) /> }
                          })}
                      </div>
                    }
                  })}
                {children()}
                <super::toast_live_region::ToastLiveRegion />
                {(show_close && !has_title)
                  .then(|| {
                    view! {
                      <CloseButton
                        on_click=Callback::new(move |()| open.set(false))
                        class="absolute top-3 right-3"
                      />
                    }
                  })}
              </div>
            </div>
          </Portal>
        }
          .into_any()
      } else {
        view! {
          <Portal>
            <div
              data-slot="sheet-overlay"
              data-state=state
              inert=inert
              aria-hidden=hidden
              class="pxl-overlay pxl-enter-fade data-[state=closed]:pointer-events-none fixed inset-0 z-[var(--z-sheet)]"
              // 用 pointerdown 而不是 click 关闭：`MobileNavDrawer` 在 pointerup 里打开抽屉
              //（区分轻点 / 拖动），随后浏览器派发同一次手势的合成 click —— 那时遮罩已
              // 盖住触发按钮，click 的命中测试落在遮罩上，会立刻把刚打开的抽屉关掉。
              // click 是旧手势的残余事件，pointerdown 才是新手势，这里只认新手势。
              on:pointerdown=move |_| open.set(false)
            ></div>
            <div
              data-modal-root=""
              role="dialog"
              aria-modal="true"
              tabindex="-1"
              data-slot="sheet-content"
              data-state=state
              inert=inert
              aria-hidden=hidden
              aria-label=move || name.with_value(|n| n.as_ref().map(TextValue::get))
              class="pxl-sheet data-[state=closed]:pointer-events-none data-[state=open]:animate-in data-[state=closed]:animate-out fill-mode-both fixed z-[var(--z-sheet)] flex flex-col gap-4 data-[state=closed]:duration-(--motion-normal) data-[state=open]:duration-(--motion-normal) data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right inset-y-0 right-0 h-full w-3/4 sm:max-w-sm"
            >
              {children()}
              <super::toast_live_region::ToastLiveRegion />
              {show_close
                .then(|| {
                  view! {
                    <CloseButton
                      on_click=Callback::new(move |()| open.set(false))
                      class="absolute top-2 right-2"
                      state=Signal::derive(state)
                    />
                  }
                })}
            </div>
          </Portal>
        }
          .into_any()
      }
    })
  }
}
