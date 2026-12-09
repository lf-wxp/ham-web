//! 工具链接列表：五组目录，服务「桌面索引面板的全部工具」与「窄屏抽屉」。
//!
//! `columns=true` 时按五组排成多列（桌面全部工具列表），否则一组接一组（移动端抽屉）。
//! 行是 `DirectorySubItem`，带档位徽标与滚动高亮；点一条由调用方跳转。
//!
//! 分组与行都按主键键控（组 id / 工具 id）：筛选只增删有变化的行，已有的行与它们的
//! 焦点、悬停状态原样保留；不会每次筛选 / 滚动高亮变化都把整份目录重建。

use leptos::prelude::*;

use super::super::tools_page::tier_of;
use super::filter::{VisibleGroup, rows_of};
use crate::i18n::t;
use crate::ui::{Directory, DirectoryGroup, DirectorySubItem};

#[component]
pub(super) fn ToolLinks(
  groups: Signal<Vec<VisibleGroup>>,
  active: Signal<Option<&'static str>>,
  on_pick: Callback<&'static str>,
  /// 五组排成多列（桌面全部工具列表）；否则按组纵向排列（抽屉）。
  #[prop(optional)]
  columns: bool,
) -> impl IntoView {
  // 非多列时用 `contents`：这层 div 不参与布局，行为与「组直接挂在目录下」一致。
  let list_class = if columns {
    "grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-5"
  } else {
    "contents"
  };
  let has_rows = Memo::new(move |_| groups.with(|gs| !gs.is_empty()));

  view! {
    <Show
      when=move || has_rows.get()
      fallback=move || {
        view! { <p class="md-muted md-sm px-2 py-3" role="status">{move || t("tools.no-match")}</p> }
      }
    >
      <Directory bare=true aria_label=Signal::derive(move || t("tools.tool-catalogue"))>
        <div class=list_class>
          <For
            each=move || groups.with(|gs| gs.iter().map(|(g, _)| *g).collect::<Vec<_>>())
            key=|g| g.id
            children=move |g| {
              let rows = Signal::derive(move || rows_of(groups, g.id));
              view! {
                <DirectoryGroup
                  label=Signal::derive(move || t(g.name))
                  count=Signal::derive(move || rows.with(Vec::len))
                >
                  <For
                    each=move || rows.get()
                    key=|(id, _)| *id
                    children=move |(id, key)| {
                      let tier = tier_of(id).map(|tier| tier.code()).unwrap_or("");
                      view! {
                        <DirectorySubItem
                          label=Signal::derive(move || crate::data::core_text_tracked(key))
                          meta=tier
                          active=Signal::derive(move || active.get() == Some(id))
                          on_click=Callback::new(move |_| on_pick.run(id))
                        />
                      }
                    }
                  />
                </DirectoryGroup>
              }
            }
          />
        </div>
      </Directory>
    </Show>
  }
}
