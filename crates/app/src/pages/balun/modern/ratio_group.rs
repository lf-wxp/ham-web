//! 02 阻抗比与用途的一组：组头（比值 / 英文小标 / 提示 / 条数）+ 列头 + 该组行。

use ham_web_core::balun::{BalunRatioGroup, balun_ratio_group_rows};
use leptos::prelude::*;

use super::ratio_row::BnRatioRow;
use crate::i18n::t;
use crate::kit_modern::knowledge_parts;

#[component]
pub(super) fn BnRatioGroup(group: BalunRatioGroup) -> impl IntoView {
  let rows_view = balun_ratio_group_rows(group)
    .map(|index| view! { <BnRatioRow index=index /> })
    .collect_view();
  let count = rows_view.len();
  let (tone, en_key, hint_key) = match group {
    BalunRatioGroup::Ratio1To1 => (
      "green",
      "knowledge.bn-group-1-en",
      "knowledge.bn-group-1-hint",
    ),
    BalunRatioGroup::Ratio4To1 => (
      "accent",
      "knowledge.bn-group-2-en",
      "knowledge.bn-group-2-hint",
    ),
    BalunRatioGroup::Ratio9To1 => (
      "blue",
      "knowledge.bn-group-3-en",
      "knowledge.bn-group-3-hint",
    ),
    BalunRatioGroup::Ratio49To64 => (
      "gold",
      "knowledge.bn-group-4-en",
      "knowledge.bn-group-4-hint",
    ),
  };

  view! {
    <div class="md-bn-rgroup" data-tone=tone>
      <div class="md-bn-rgroup-head">
        <span class="md-bn-rgroup-ratio md-mono">{group.name()}</span>
        <span class="md-bn-rgroup-en md-mono">{move || t(en_key)}</span>
        <span class="md-bn-rgroup-hint">{move || t(hint_key)}</span>
        <span class="md-bn-rgroup-count md-mono">
          {move || knowledge_parts::item_count_text(count)}
        </span>
      </div>
      <div class="md-bn-colhead" aria-hidden="true">
        <span>{move || t("knowledge.bn-ratio-col-use")}</span>
        <span>{move || t("knowledge.bn-ratio-col-read")}</span>
      </div>
      <ol class="md-bn-rlist">{rows_view}</ol>
    </div>
  }
}
