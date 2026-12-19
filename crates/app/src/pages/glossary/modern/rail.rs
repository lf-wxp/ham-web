//! 236px 分类索引（桌面吸顶）：00 全部术语 + 01–09 九类 + 底部三行总量与口径注。
//!
//! 分类只筛选当前词条，不改搜索词；计数按当前范围（含「只看英文缩写」）派生。

use std::collections::HashMap;

use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::{category_label, is_ring_category, listed_categories};
use crate::components::common::StickyPanel;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

use super::super::ALL;

#[component]
pub(super) fn GlossaryRail(
  cat: RwSignal<String>,
  on_cat: Callback<String>,
  base_len: Memo<usize>,
  cat_count: Memo<HashMap<&'static str, usize>>,
  total: usize,
  abbr_total: usize,
  category_total: usize,
) -> impl IntoView {
  let mut rows: Vec<(&'static str, String, bool)> = vec![(ALL, "00".to_owned(), true)];
  for (index, category) in listed_categories().into_iter().enumerate() {
    rows.push((category.key, format_ordinal(index), false));
  }

  view! {
    <aside class="md-gloss-rail" aria-label=move || t("knowledge.term-categories")>
      <StickyPanel class="md-gloss-rail-sticky" offset=14.0>
        <ModernPanel
          class="md-gloss-rail-panel"
          title_tag=PanelTitleTag::P
          flush=true
          title=TextValue::i18n("knowledge.glossary-panel-categories")
          meta=TextValue::i18n("radio.filter")
        >
          <div class="md-gloss-rail-body">
            <div
              class="md-gloss-cat-list"
              role="group"
              aria-label=move || t("knowledge.term-categories")
            >
              {rows
                .into_iter()
                .map(|(key, no, is_all)| {
                  let ring = !is_all && is_ring_category(key);
                  let pressed = move || cat.with(|c| c == key).to_string();
                  let count = move || {
                    if is_all {
                      base_len.get()
                    } else {
                      cat_count.with(|m| m.get(key).copied().unwrap_or(0))
                    }
                  };
                  view! {
                    <button
                      type="button"
                      class="md-gloss-cat-row"
                      data-cat=key
                      data-ring=ring.then_some("1")
                      aria-pressed=pressed
                      on:click=move |_| {
                        if cat.with_untracked(|c| c != key) {
                          on_cat.run(key.to_owned());
                        }
                      }
                    >
                      <span class="md-gloss-cat-no md-mono" aria-hidden="true">{no}</span>
                      <span class="md-gloss-cat-name">
                        <i class="md-gloss-cat-dot" aria-hidden="true"></i>
                        {move || category_label(key)}
                      </span>
                      <span class="md-gloss-cat-count md-mono">{count}</span>
                    </button>
                  }
                })
                .collect_view()}
            </div>

            <div class="md-gloss-rail-foot">
              <div class="md-gloss-rail-stat">
                <span>{move || t("knowledge.total-terms")}</span>
                <b class="md-mono">{total}</b>
              </div>
              <div class="md-gloss-rail-stat">
                <span>{move || t("knowledge.english-abbreviations")}</span>
                <b class="md-mono">{abbr_total}</b>
              </div>
              <div class="md-gloss-rail-stat">
                <span>{move || t("exam.category")}</span>
                <b class="md-mono">{category_total}</b>
              </div>
              <p class="md-gloss-note">
                {move || t("knowledge.glossary-category-note")}
              </p>
            </div>
          </div>
        </ModernPanel>
      </StickyPanel>
    </aside>
  }
}
