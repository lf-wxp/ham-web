//! 01 六条路径的一组：组码 + 层名（`h3`）+ 英文小标 + 条数 + 组头描述，下方两张方式卡。
//!
//! 组名与描述只取 `SP_GROUPS` 里的原文机制词；条数由本组 `modes` 长度派生。

use ham_web_core::special_prop::SP_GROUPS;
use leptos::prelude::*;

use super::mode_card::SpModeCard;
use super::{item_count_text, translated};

#[component]
pub(super) fn SpGroup(index: usize) -> impl IntoView {
  let group = &SP_GROUPS[index];
  let count = group.modes.len();
  let cards = group
    .modes
    .iter()
    .map(|&mode| view! { <SpModeCard mode=mode group=index /> })
    .collect_view();

  view! {
    <div class="md-sp-group" data-group=group.key data-tone=group.tone.as_str()>
      <div class="md-sp-group-head">
        <span class="md-sp-group-code md-mono">{group.key}</span>
        <h3 class="md-sp-group-name">{translated(group.name)}</h3>
        <span class="md-sp-group-en md-mono">{group.en}</span>
        <span class="md-sp-group-count md-mono">{move || item_count_text(count)}</span>
        <span class="md-sp-group-desc">{translated(group.desc)}</span>
      </div>
      <div class="md-sp-grid">{cards}</div>
    </div>
  }
}
