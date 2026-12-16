//! 窄屏抽屉里的工位目录（`ModernMenuDrawer` 的内容）。
//!
//! 与桌面目录共用同一份 `state.filter` 与当前工位；行沿用 `ui::Directory` 一族（`.md-dir`），
//! 所以 `<768` 的页内菜单交互与题库 / 术语页完全一致；选中一行后关闭抽屉。

use leptos::prelude::*;

use super::super::tools_page::{TOOL_WORKBENCHES, tier_of};
use super::c2_links::C2Links;
use super::deck_chips::DeckChips;
use super::filter::{VisibleGroup, rows_of};
use super::state::ToolsDeckState;
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon, ModernInput};
use crate::ui::{Directory, DirectoryGroup, DirectorySubItem};

/// 抽屉里的一份目录。筛选输入框绑的是与桌面目录同一份 `state.filter`（改一处两边同步）。
#[component]
pub(super) fn DrawerDeck(state: ToolsDeckState) -> impl IntoView {
  let filter = state.filter;
  let visible: Signal<Vec<VisibleGroup>> = filter.visible.into();
  let has_rows = Memo::new(move |_| visible.with(|gs| !gs.is_empty()));
  let drawer = state.drawer_open;
  let active = state.active;
  let close_drawer = Callback::new(move |_| drawer.set(false));

  view! {
    <div class="md-tools-drawer">
      <div class="md-tools-search">
        <ModernInput
          value=Signal::derive(move || filter.query.get())
          on_input=Callback::new(move |v: String| filter.query.set(v))
          kind=Signal::derive(|| "search".to_owned())
          placeholder=Signal::derive(move || t("tools.filter-tools"))
          aria_label=Signal::derive(move || t("tools.filter-label"))
          prefix=ViewFn::from(|| view! { <ModernIcon kind=MIcon::Search /> })
        />
      </div>

      <DeckChips state=state />

      <Show
        when=move || has_rows.get()
        fallback=move || {
          view! {
            <div class="md-tools-empty">
              <span role="status">{move || t("tools.deck-empty")}</span>
              <button
                type="button"
                class="md-tools-clear"
                on:click=move |_| filter.clear()
              >
                {move || t("tools.deck-clear")}
              </button>
            </div>
          }
        }
      >
        <Directory bare=true aria_label=Signal::derive(move || t("tools.deck-nav-label"))>
          <For
            each={move || visible.with(|gs| gs.iter().map(|(g, _)| *g).collect::<Vec<_>>())}
            key={|g| g.id}
            children={move |group| {
              let rows = Signal::derive(move || rows_of(visible, group.id));
              view! {
                <DirectoryGroup
                  label=Signal::derive(move || t(group.name))
                  count=Signal::derive(move || rows.with(Vec::len))
                >
                  <For
                    each={move || rows.get()}
                    key={|(id, _)| *id}
                    children={move |(id, key)| {
                      let tier = tier_of(id).map(|tier| tier.code()).unwrap_or("");
                      view! {
                        <DirectorySubItem
                          label=Signal::derive(move || crate::data::core_text_tracked(key))
                          meta=tier
                          active=Signal::derive(move || active.get() == id)
                          on_click=Callback::new(move |_| {
                            active.set(id);
                            drawer.set(false);
                            // 等抽屉关闭、滚动锁释放后再把台面滚回视口：手机可能在页尾
                            // 打开抽屉，不滚回来看不到刚选的工位。
                            request_animation_frame(move || {
                              if let Some(bench) = crate::util::document()
                                .get_element_by_id("tools-bench")
                              {
                                crate::util::scroll_to_element(&bench);
                              }
                            });
                          })
                        />
                      }
                    }
                  } />
                </DirectoryGroup>
              }
            }
          } />
        </Directory>
      </Show>

      <Show when=move || filter.c2_visible.get()>
        <div class="md-tools-drawer-c2">
          <div class="md-tools-bank-head">
            <span>{move || t("tools.deck-c2-group")}</span>
            <span>{TOOL_WORKBENCHES.len()}</span>
          </div>
          <C2Links on_navigate=close_drawer />
        </div>
      </Show>
    </div>
  }
}
