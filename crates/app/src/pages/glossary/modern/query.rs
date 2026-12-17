//! 检索条：44px 搜索框 + 桌面「只看英文缩写」Chip + 口径注 + 窄屏分类横滑条。

use std::collections::HashMap;

use leptos::prelude::*;

use super::SEARCH_ID;
use super::chips::GlossaryChips;
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon, ModernInput};
use crate::ui::{ChipToggle, TextValue};

#[component]
pub(super) fn GlossaryQuery(
  kw: RwSignal<String>,
  on_input: Callback<String>,
  abbr_only: RwSignal<bool>,
  on_abbr: Callback<bool>,
  abbr_total: usize,
  cat: RwSignal<String>,
  on_cat: Callback<String>,
  base_len: Memo<usize>,
  cat_count: Memo<HashMap<&'static str, usize>>,
) -> impl IntoView {
  view! {
    <div class="md-panel md-gloss-query">
      <div class="md-gloss-query-top">
        <ModernInput
          value=kw
          on_input=on_input
          kind="search"
          id=Signal::derive(|| SEARCH_ID.to_owned())
          placeholder=Signal::derive(move || {
              t("knowledge.search-terms-abbreviations-explanations")
          })
          aria_label=Signal::derive(move || t("knowledge.glossary-search-label"))
          prefix=ViewFn::from(|| view! { <ModernIcon kind=MIcon::Search /> })
          class="md-gloss-search"
          clear_label=TextValue::i18n("knowledge.glossary-clear-search")
        />

        <span class="md-gloss-abbr-desktop">
          <ChipToggle
            active=Signal::derive(move || abbr_only.get())
            on_change=on_abbr
            count=Signal::derive(move || abbr_total)
          >
            {move || t("knowledge.english-abbreviations-only")}
          </ChipToggle>
        </span>

        <span class="md-gloss-query-note">
          {move || t("knowledge.glossary-query-note")}
        </span>
      </div>

      <GlossaryChips
        cat=cat
        on_cat=on_cat
        base_len=base_len
        cat_count=cat_count
        abbr_only=abbr_only
        on_abbr=on_abbr
        abbr_total=abbr_total
      />
    </div>
  }
}
