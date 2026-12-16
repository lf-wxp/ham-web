//! 目录第 06 组与窄屏抽屉共用的 C2 工作台链接行。
//!
//! 两处入口读同一份 `TOOL_WORKBENCHES` + 说明词条，避免各抄一遍路径与文案。
//! 抽屉可选 `on_navigate`：点链接后收起抽屉。

use leptos::prelude::*;

use super::super::tools_page::TOOL_WORKBENCHES;
use super::workbench::{WORKBENCH_NOTES, workbench_title};
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon};

/// C2 独立路由链接列表（`.md-tools-c2` 行）。
#[component]
pub(super) fn C2Links(
  /// 点链接时额外回调（抽屉里用来 `drawer_open.set(false)`）。
  #[prop(optional)]
  on_navigate: Option<Callback<()>>,
) -> impl IntoView {
  TOOL_WORKBENCHES
    .iter()
    .zip(WORKBENCH_NOTES.iter())
    .map(|(path, note)| {
      let path = *path;
      let note = *note;
      view! {
        <a
          class="md-tools-c2"
          href=path
          on:click=move |_| {
            if let Some(cb) = on_navigate {
              cb.run(());
            }
          }
        >
          <span class="md-tools-c2-title">
            {move || crate::data::core_text_tracked(workbench_title(path))}
          </span>
          <span class="md-tools-c2-note">{move || t(note)}</span>
          <span class="md-tools-c2-go">
            {path}
            <ModernIcon kind=MIcon::ChevronRight />
          </span>
        </a>
      }
    })
    .collect_view()
}
