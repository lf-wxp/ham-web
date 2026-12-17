//! 窄屏分类横滑条：固定「只看缩写」Chip + 分隔线 + 可横滑的互斥分类 Chip 行。
//!
//! 窄屏与桌面索引共用同一份分类计数；分类用 [`ChipGroup`]（`role="radiogroup"`），
//! 「只看缩写」仍是独立开关（[`ChipToggle`]）。

use std::collections::HashMap;

use leptos::prelude::*;

use super::{category_label, is_ring_category, listed_categories};
use crate::i18n::t;
use crate::ui::{Chip, ChipGroup, ChipToggle, TextValue};

use super::super::ALL;

#[component]
pub(super) fn GlossaryChips(
  cat: RwSignal<String>,
  on_cat: Callback<String>,
  base_len: Memo<usize>,
  cat_count: Memo<HashMap<&'static str, usize>>,
  abbr_only: RwSignal<bool>,
  on_abbr: Callback<bool>,
  abbr_total: usize,
) -> impl IntoView {
  let all_count = Signal::derive(move || base_len.get());
  let cat_value = Signal::derive(move || cat.get());

  view! {
    <div class="md-gloss-cat-chips">
      <span class="md-gloss-mobile-abbr">
        <ChipToggle
          active=Signal::derive(move || abbr_only.get())
          on_change=on_abbr
          aria_label=TextValue::i18n("knowledge.english-abbreviations-only")
          count=Signal::derive(move || abbr_total)
        >
          {move || t("knowledge.glossary-abbr-short")}
        </ChipToggle>
      </span>
      <span class="md-gloss-chip-sep" aria-hidden="true"></span>

      <ChipGroup
        value=cat_value
        on_change=on_cat
        aria_label=Signal::derive(move || t("knowledge.term-categories"))
        class="md-gloss-cat-chips-scroll"
      >
        <span data-cat=ALL>
          <Chip value=ALL.to_owned() count=all_count>
            <i class="md-gloss-chip-dot" aria-hidden="true"></i>
            <span>{move || category_label(ALL)}</span>
          </Chip>
        </span>

        {listed_categories()
          .into_iter()
          .map(|category| {
            let key = category.key;
            let ring = is_ring_category(key);
            let count = Signal::derive(move || {
              cat_count.with(|m| m.get(key).copied().unwrap_or(0))
            });
            view! {
              <span data-cat=key data-ring=ring.then_some("1")>
                <Chip value=key.to_owned() count=count>
                  <i class="md-gloss-chip-dot" aria-hidden="true"></i>
                  <span>{move || category_label(key)}</span>
                </Chip>
              </span>
            }
          })
          .collect_view()}
      </ChipGroup>
    </div>
  }
}
