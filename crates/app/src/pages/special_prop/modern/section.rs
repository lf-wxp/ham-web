//! 页头右栏「路径分层 / SECTION」：A 地外 → B 电离层 → C 对流层三条分层尺。
//!
//! 每行写组码、层名与「条数 · 编码」；`<720` 压成三段小尺并隐藏表头与底注（三层结构在
//! 下方组头里仍会重复）。分层只表示意，不是高度读数。

use ham_web_core::special_prop::{SP_GROUPS, SP_MODE_META};
use leptos::prelude::*;

use super::{layer_count_text, translated};
use crate::i18n::t;

#[component]
pub(super) fn SpSection() -> impl IntoView {
  let rows = SP_GROUPS
    .iter()
    .map(|group| {
      let codes = group
        .modes
        .iter()
        .map(|&index| SP_MODE_META[index].code)
        .collect::<Vec<_>>()
        .join(" ");
      let meta = format!("{} · {}", group.modes.len(), codes);
      view! {
        <li class="md-sp-sect-row" data-tone=group.tone.as_str()>
          <span class="md-sp-sect-code md-mono">{group.key}</span>
          <span class="md-sp-sect-name">{translated(group.name)}</span>
          <span class="md-sp-sect-meta md-mono">{meta}</span>
        </li>
      }
    })
    .collect_view();

  view! {
    <div class="md-sp-sect">
      <div class="md-sp-sect-head">
        <span>{move || t("knowledge.sp-sect-title")}</span>
        <span class="md-mono">{move || layer_count_text(SP_GROUPS.len())}</span>
      </div>
      <ol class="md-sp-sect-list" aria-label=move || t("knowledge.sp-sect-aria")>{rows}</ol>
      <p class="md-sp-sect-note">{move || t("knowledge.sp-sect-note")}</p>
    </div>
  }
}
