//! 命令面板壳（⌘K 调谐台 / 全站搜索共用）。
//!
//! 设计板 `F.commandDialog` 是**一个壳 + 两种数据源**：容器、输入行、结果区、页脚、
//! 焦点 / 退场 / 滚动锁都只写一次；`source` 只决定 `data-source` 与结果内容。这里照此实现，
//! 两个调用方只提供各自的查询结果与键盘游标，不再各拼一套 `md-palette` DOM。
//!
//! 壳不关心结果语义：结果区是 `children`，由调谐台放 `role=listbox` 的路由行，
//! 全站搜索放按来源分段的内容行。

use super::backdrop::Backdrop;
use crate::focus::use_escape_close;
use crate::presence::use_presence;
use leptos::portal::Portal;
use leptos::prelude::*;

/// 命令面板壳。
#[component]
pub fn ModernCommand(
  open: RwSignal<bool>,
  /// `routes`（调谐台）或 `content`（全站搜索），只写进 `data-source`。
  source: &'static str,
  /// 对话框的无障碍名（`aria-label`）。
  label: Signal<String>,
  /// 输入行左侧的字形（设计板 `⌖` / `⌕`）。
  glyph: &'static str,
  /// 输入框占位文字。
  placeholder: Signal<String>,
  /// 输入框的无障碍名。
  input_aria: Signal<String>,
  /// 输入行右侧的键帽（`⌘K` / `/`）。
  keycap: &'static str,
  /// 输入框类型（`text` / `search`）。
  #[prop(default = "text")]
  input_type: &'static str,
  /// 受控查询串。
  value: RwSignal<String>,
  /// 每次可派发的输入（组字中间的串由壳挡掉）。
  on_input: Callback<String>,
  /// 输入框上的键盘处理（调谐台的 ↑↓ / Enter；搜索不需要）。
  #[prop(optional)]
  on_keydown: Option<Callback<web_sys::KeyboardEvent>>,
  /// 输入框的 `aria-controls`（调谐台指向结果 listbox）。
  #[prop(optional)]
  controls: Option<&'static str>,
  /// 是否为 combobox 语义（调谐台 true，全站搜索 false）。
  #[prop(default = false)]
  combobox: bool,
  /// 结果列表当前是否展开（有结果）。combobox 的 `aria-expanded` 读它；不传按「始终展开」。
  #[prop(optional)]
  expanded: Option<Signal<bool>>,
  /// 键盘游标指向的结果 id（combobox 用）。
  #[prop(optional)]
  active_descendant: Option<Signal<Option<String>>>,
  /// 输入中：底边扫掠一条行动色。
  scanning: Signal<bool>,
  /// 页脚左侧说明。
  footer_note: Signal<String>,
  /// 页脚右侧状态词（`IDLE` / `SCANNING` / `STATIC`）。
  state_label: Signal<&'static str>,
  children: ChildrenFn,
) -> impl IntoView {
  let presence = use_presence(open);
  let backdrop = Backdrop::new(open);
  use_escape_close(open);
  crate::overlay::use_scroll_lock(open);
  crate::focus::use_modal_focus(open);
  let input_ref = NodeRef::<leptos::html::Input>::new();
  let compose = crate::composition::Composition::new();

  // 打开时把焦点交给输入框（`autofocus` 在 Portal 里不生效）。
  // 代际号守回调：组件卸载或快速开合后，「迟到的那一帧」发现代号变了就不再摸节点
  // （`input_ref` 在卸载后本来就是 `None`，这里再把「卸载后才到帧」的窗口也关掉）。
  let focus_gen = StoredValue::new(0u64);
  on_cleanup(move || {
    focus_gen.try_update_value(|g| *g += 1);
  });
  Effect::new(move |_| {
    if open.get()
      && let Some(mine) = focus_gen.try_update_value(|g| {
        *g += 1;
        *g
      })
    {
      request_animation_frame(move || {
        if focus_gen.try_get_value() == Some(mine)
          && let Some(el) = input_ref.get_untracked()
        {
          let _ = el.focus();
        }
      });
    }
  });

  let active = move || active_descendant.and_then(|s| s.get());
  let data_state = move || if scanning.get() { "scanning" } else { "idle" };

  view! {
    {move || {
      // `ChildrenFn` 不能直接移进 `then` 的 FnOnce 闭包：每次渲染克隆一份，
      // 外层闭包保持 `FnMut`，面板在退场/重开时也还能重建结果区。
      let children = children.clone();
      presence.visible.get().then(|| {
        view! {
          <Portal>
            <div
              class="md-palette-backdrop"
              data-state=crate::presence::state_attr(open)
              inert=presence.inert()
              aria-hidden=presence.aria_hidden()
              on:pointerdown=backdrop.on_pointerdown()
              on:click=backdrop.on_click()
            >
              <div
                class="md-palette"
                data-modal-root=""
                data-source=source
                data-state=data_state
                tabindex="-1"
                role="dialog"
                aria-modal="true"
                aria-label=move || label.get()
              >
                <div class="md-palette-input-row">
                  <span class="md-palette-glyph" aria-hidden="true">{glyph}</span>
                  // 刻意的例外：命令面板的输入行是「字形 + 无边框输入 + 键帽」的 flex 行，
                  // `Input` 的外框、清除按钮与内距都会改掉这一行的几何。
                  <input
                    node_ref=input_ref
                    class="md-palette-input"
                    type=input_type
                    autocomplete="off"
                    role=combobox.then_some("combobox")
                    aria-expanded=move || {
                      combobox.then(|| expanded.is_none_or(|e| e.get()).to_string())
                    }
                    aria-controls=combobox.then_some(controls).flatten()
                    aria-autocomplete=combobox.then_some("list")
                    aria-activedescendant=active
                    placeholder=move || placeholder.get()
                    aria-label=move || input_aria.get()
                    prop:value=move || value.get()
                    on:input=move |e| {
                      if let Some(v) = compose.on_input(&e) {
                        on_input.run(v);
                      }
                    }
                    on:compositionend=move |e| {
                      if let Some(v) = compose.on_end(&e) {
                        on_input.run(v);
                      }
                    }
                    on:keydown=move |e| {
                      if let Some(cb) = on_keydown {
                        cb.run(e);
                      }
                    }
                  />
                  <kbd class="md-key">{keycap}</kbd>
                </div>

                <div class="md-palette-body">{children()}</div>

                <div class="md-palette-foot">
                  <span>{move || footer_note.get()}</span>
                  <span class="md-palette-state">{move || state_label.get()}</span>
                </div>
              </div>
            </div>
          </Portal>
        }
      })
    }}
  }
}
