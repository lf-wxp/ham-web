//! 一条词条行：编号 / 术语 + 缩写 + 分类 / 英文全称 / 解释 / 别名与参见 / 题库读数。
//!
//! 题库读数只列正数题库，链接直达 `/browse?bank=…&q=…`；全零、统计中、不统计三态各有文案。

use ham_web_core::Bank;
use ham_web_core::glossary::GlossaryEntry;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::super::hits::HitMap;
use super::super::{browse_href, category_meta, is_countable};
use super::{bank_key, is_ring_category};
use crate::data::{core_text_tracked, kt_tracked};
use crate::i18n::{t, tf};
use crate::kit_modern::{MIcon, ModernIcon};

#[component]
pub(super) fn GlossaryEntryRow(
  position: ReadSignal<usize>,
  entry: &'static GlossaryEntry,
  hits: RwSignal<HitMap>,
  banks_unavailable: RwSignal<bool>,
  on_jump: Callback<String>,
) -> impl IntoView {
  let cat_key = entry.category_key();
  let (cat_name, _) = category_meta(cat_key);
  let ring = is_ring_category(cat_key);
  let ascii = entry.term.is_ascii();
  let abbr = entry.abbr.as_deref().filter(|a| *a != entry.term);
  let countable = is_countable(&entry.term);

  let counts = Memo::new(move |_| {
    if !countable {
      return None;
    }
    hits.with(|m| m.get(entry.term.as_str()).cloned())
  });

  view! {
    <article class="md-gloss-entry" data-cat=cat_key data-ring=ring.then_some("1")>
      <span class="md-gloss-no md-mono" aria-hidden="true">
        {move || format_ordinal(position.get())}
      </span>

      <div class="md-gloss-main">
        <div class="md-gloss-title-row">
          <h3 class=if ascii { "md-gloss-term md-gloss-term--ascii" } else { "md-gloss-term" }>
            {move || kt_tracked(entry.term.as_str())}
          </h3>
          {abbr
            .map(|a| {
              view! {
                <span
                  class="md-gloss-abbr md-mono"
                  title=move || t("knowledge.english-abbreviations")
                >
                  {a}
                </span>
              }
            })}
          <span class="md-gloss-cat">
            <i class="md-gloss-cat-dot" aria-hidden="true"></i>
            {move || core_text_tracked(cat_name)}
          </span>
        </div>

        {entry.en.as_deref().map(|en| view! { <p class="md-gloss-en">{en}</p> })}

        <p class="md-gloss-desc">{move || kt_tracked(entry.desc.as_str())}</p>

        {(!entry.aliases.is_empty() || entry.see.is_some())
          .then(|| {
            view! {
              <div class="md-gloss-meta">
                {(!entry.aliases.is_empty())
                  .then(|| {
                    view! {
                      <span class="md-gloss-alias">
                        <b>{move || t("knowledge.glossary-alias-label")}</b>
                        " "
                        {move || {
                          let sep = t("knowledge.qcode-alias-sep");
                          entry
                            .aliases
                            .iter()
                            .map(|a| kt_tracked(a))
                            .collect::<Vec<_>>()
                            .join(&sep)
                        }}
                      </span>
                    }
                  })}
                {entry
                  .see
                  .as_deref()
                  .map(|see| {
                    view! {
                      <span class="md-gloss-see">
                        <b>{move || t("knowledge.glossary-see-label")}</b>
                        " "
                        <button
                          type="button"
                          class="md-gloss-jump"
                          on:click=move |_| on_jump.run(see.to_owned())
                        >
                          {move || kt_tracked(see)}
                          <ModernIcon kind=MIcon::ChevronRight />
                        </button>
                      </span>
                    }
                  })}
              </div>
            }
          })}
      </div>

      <div class="md-gloss-hits">
        <span class="md-gloss-hits-label">
          {move || t("knowledge.glossary-bank-appears")}
        </span>
        {move || {
          if !countable {
            return view! {
              <span class="md-gloss-hits-empty">
                {move || t("knowledge.glossary-bank-not-counted")}
              </span>
            }
              .into_any();
          }
          match counts.get() {
            None => {
              if banks_unavailable.get() {
                view! {
                  <span class="md-gloss-hits-empty">
                    {move || t("knowledge.glossary-bank-unavailable")}
                  </span>
                }
                .into_any()
              } else {
                view! {
                  <span class="md-gloss-hits-empty">
                    {move || t("knowledge.glossary-bank-counting")}
                  </span>
                }
                .into_any()
              }
            }
            Some(list) => {
              let positive: Vec<(Bank, usize)> = list
                .into_iter()
                .filter(|(_, n)| *n > 0)
                .collect();
              if positive.is_empty() {
                view! {
                  <span class="md-gloss-hits-empty">
                    {move || t("knowledge.glossary-bank-none")}
                  </span>
                }
                  .into_any()
              } else {
                view! {
                  <div class="md-gloss-hit-list">
                    {positive
                      .into_iter()
                      .map(|(bank, n)| {
                        let href = browse_href(bank, &entry.term);
                        view! {
                          <a
                            class="md-gloss-hit"
                            href=href
                            title=move || {
                              tf(
                                "common.view-questions-containing-in-count",
                                &[bank.as_str(), entry.term.as_str(), &n.to_string()],
                              )
                            }
                            aria-label=move || {
                              tf(
                                "common.view-questions-containing-in-count",
                                &[bank.as_str(), entry.term.as_str(), &n.to_string()],
                              )
                            }
                          >
                            <span class="md-gloss-hit-key md-mono">
                              {move || bank_key(bank)}
                            </span>
                            <b class="md-gloss-hit-n md-mono">{n}</b>
                          </a>
                        }
                      })
                      .collect_view()}
                  </div>
                }
                .into_any()
              }
            }
          }
        }}
      </div>
    </article>
  }
}
