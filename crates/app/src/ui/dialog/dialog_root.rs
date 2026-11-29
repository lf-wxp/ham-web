use leptos::portal::Portal;
use leptos::prelude::*;

use crate::cn::cn;
use crate::icons::{Icon, IconKind};

use crate::focus::{use_escape_close, use_modal_focus};
use crate::i18n::t;
use crate::presence::{aria_hidden_attr, inert_attr, state_attr};

/// 居中模态对话框。
///
/// `class` 会与默认类名合并（可覆盖 `max-w-*`、`sm:max-w-*` 等）。
#[component]
pub fn Dialog(
  open: RwSignal<bool>,
  #[prop(optional, into)] class: String,
  #[prop(optional, default = true)] show_close: bool,
  /// 无可见标题时的无障碍名称；有标题时会自动用首个标题命名。
  ///
  /// 传**词条 key 或中文原文**（组件内部再 `t()`），不要传 `t(…)` 的结果 ——
  /// 后者只求值一次，切语言后无障碍名会停在旧语言。
  #[prop(optional, into)]
  label: Option<String>,
  children: ChildrenFn,
) -> impl IntoView {
  let mounted = crate::presence::use_presence(open).visible;
  // 模态三件套（焦点 / 滚动锁 / Esc）走共享实现：`check-structure` 的 C7.8 守着。
  use_modal_focus(open);
  crate::overlay::use_scroll_lock(open);
  use_escape_close(open);
  let modern = crate::kit::is_modern_at_mount();
  let class = cn(&[
    // 对话框是整页唯一的「主角」：`.pxl-popover` 窗口（实心底 + 粗描边 + 硬偏移投影）。
    // 入场是 `pop-in`（向上跳 8px、3 帧），不做缩放 —— 缩放会让点阵文字在中间帧变糊。
    //
    // 水平居中两套皮肤都用 `inset-x-0 mx-auto`，不写 `left-1/2 -translate-x-1/2`：后者在面板宽度
    // 为奇数（375px 视口 → 343px 宽）时平移量是 -171.5px，面板落在半个 CSS 像素上；iOS Safari
    // 对这种半像素的合成层会漏画里面输入框焦点虚线环的左边那一整条（iPhone 12 mini / iOS 18 实测，
    // 去掉水平 `translate` 即恢复）。手机档 `100% - 2rem` 的两侧边距各 1rem，左沿恒为整数；
    // `sm:` 起面板有固定宽度上限，奇数视口仍可能落在半像素，但没有水平合成层位移，不再触发漏画。
    // 垂直居中仍用 `-translate-y-1/2`（独立的 `translate` 属性，与动画的 `transform` 互不覆盖）。
    if modern {
      // 现代风：`.md-dialog-panel` 自带圆角、浮层阴影与只做不透明度的入场动画；这里只补
      // 宽度上限、内距与定位。层级用 `z-[70]`（= `.md-modal`）：`z-50` 会被移动端 dock（55）
      // 盖在遮罩上，还能点穿去导航。
      "md-dialog-panel data-[state=closed]:pointer-events-none fixed inset-x-0 mx-auto top-1/2 z-[70] flex flex-col w-full max-w-[calc(100%-2rem)] -translate-y-1/2 gap-4 p-4 sm:max-w-lg sm:p-6 max-h-[calc(100svh-2rem)] overflow-hidden min-h-0"
    } else {
      // 内边距 `p-4 sm:p-6` 被 `search_dialog.rs` 的像素风标题栏用负外边距抵消：改这里要同步改那边。
      // 手机档顶端留 1rem；`sm:` 起改为垂直居中。
      "pxl-popover pxl-enter data-[state=closed]:pointer-events-none fixed inset-x-0 mx-auto top-4 z-[var(--z-modal)] flex flex-col w-full max-w-[calc(100%-2rem)] gap-4 p-4 sm:max-w-lg sm:top-1/2 sm:-translate-y-1/2 sm:p-6 max-h-[calc(100svh-2rem)] overflow-hidden min-h-0"
    },
    &class,
  ]);
  let state = state_attr(open);
  let inert = inert_attr(open);
  let hidden = aria_hidden_attr(open);

  move || {
    mounted.get().then(|| {
      let children = children.clone();
      let class = class.clone();
      // `StoredValue` 是 `Copy`：交给属性闭包时不会把 `Option<String>` move 出去
      //（否则闭包变成 `FnOnce`，`children()` 那层 `ChildrenFn` 就不成立了）。
      let label = StoredValue::new(label.clone().unwrap_or_default());
      view! {
        <Portal>
          <div
            data-slot="dialog-overlay"
            data-state=state
            inert=inert
            aria-hidden=hidden
            class=if modern {
              "md-dialog-veil data-[state=closed]:pointer-events-none fixed inset-0 z-[70]"
            } else {
              "pxl-overlay pxl-enter-fade data-[state=closed]:pointer-events-none fixed inset-0 z-[var(--z-modal)]"
            }
            on:click=move |_| open.set(false)
          ></div>
          <div
            data-modal-root=""
            role="dialog"
            aria-modal="true"
            aria-label=move || {
              let l = label.get_value();
              (!l.is_empty()).then(|| t(&l))
            }
            tabindex="-1"
            data-slot="dialog-content"
            data-state=state
            inert=inert
            aria-hidden=hidden
            class=class.clone()
          >
            {children()}
            <super::toast_live_region::ToastLiveRegion />
            {show_close
              .then(|| {
                view! {
                  <button
                    type="button"
                    data-slot="dialog-close"
                    data-state=state
                    class=if modern {
                      "md-icon-btn absolute top-3 right-3"
                    } else {
                      "pxl-btn pxl-btn-destructive absolute top-2 right-2 size-8 px-0 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5"
                    }
                    on:click=move |_| open.set(false)
                  >
                    <Icon kind=IconKind::X />
                    <span class="sr-only">{move || t("log.close")}</span>
                  </button>
                }
              })}
          </div>
        </Portal>
      }
    })
  }
}
