//! 词条册面板：结果条 + 连续词条行 + 空态 + 加载更多 + 脚注。
//!
//! 结果条的匹配数是页面唯一 `role="status"` 节点；空态只属于筛选无匹配；
//! 每批 60 条，首屏先建 12 条、之后每帧补 16 条（`card_cap` 由页面壳驱动）。

use ham_web_core::glossary::GlossaryEntry;
use leptos::prelude::*;

use super::super::PAGE;
use super::super::hits::HitMap;
use super::entry::GlossaryEntryRow;
use super::{LEXICON_ID, entries_meta_text, footnote_text, load_more_text};
use crate::i18n::{t, tp_around};
use crate::kit_modern::{
  MIcon, ModernIcon, ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag,
};
use crate::ui::{Button, Size, TextValue, Variant};

#[component]
pub(super) fn GlossaryLexicon(
  entries: &'static [GlossaryEntry],
  filtered: Memo<Vec<usize>>,
  base_len: Memo<usize>,
  cat: RwSignal<String>,
  visible: RwSignal<usize>,
  card_cap: RwSignal<usize>,
  hit_map: RwSignal<HitMap>,
  banks_unavailable: RwSignal<bool>,
  on_jump: Callback<String>,
  on_clear: Callback<()>,
  total: usize,
  category_total: usize,
) -> impl IntoView {
  let meta = TextValue::from(Signal::derive(move || {
    entries_meta_text(total, category_total)
  }));

  let shown_rows = move || {
    let limit = visible.get().min(card_cap.get());
    filtered.with(|f| f.iter().copied().take(limit).collect::<Vec<usize>>())
  };

  let count_state = move || filtered.with(Vec::len);

  view! {
    <ModernPanel
      id=LEXICON_ID
      tabindex="-1"
      class="md-gloss-list-panel"
      title_tag=PanelTitleTag::P
      flush=true
      title=TextValue::i18n("knowledge.glossary-panel-entries")
      meta=meta
    >
      <div class="md-gloss-result">
        <span
          class="md-gloss-result-lamp"
          data-tone=move || if count_state() == 0 { "empty" } else { "live" }
          aria-hidden="true"
        ></span>
        <span class="md-gloss-result-count" role="status" aria-live="polite" aria-atomic="true">
          {move || {
            let n = count_state();
            let (before, after) = tp_around("exam.matches", n);
            view! {
              {before}
              <b class="md-mono">{n}</b>
              {after}
            }
          }}
        </span>
        <span class="md-gloss-result-den">
          "/ "
          <span>{move || base_len.get()}</span>
        </span>
        <span class="md-gloss-scope">{move || super::category_label(&cat.get())}</span>
        <span class="md-gloss-result-sort">{move || t("knowledge.glossary-sort")}</span>
      </div>

      {move || {
        let n = count_state();
        if n == 0 {
          return view! {
            <div class="md-gloss-empty">
              <span class="md-gloss-empty-icon">
                <ModernIcon kind=MIcon::Search />
              </span>
              <h3>{move || t("knowledge.no-matching-terms")}</h3>
              <p>{move || t("knowledge.glossary-empty-hint")}</p>
              <Button
                variant=Variant::Outline
                size=Size::Sm
                on_click=on_clear
              >
                {move || t("knowledge.glossary-clear-filters")}
              </Button>
            </div>
          }
          .into_any();
        }
        view! {
          <div class="md-gloss-list">
            <ForEnumerate
              each=shown_rows
              key=|i| *i
              children={move |position: ReadSignal<usize>, i: usize| {
                view! {
                  <GlossaryEntryRow
                    position=position
                    entry=&entries[i]
                    hits=hit_map
                    banks_unavailable=banks_unavailable
                    on_jump=on_jump
                  />
                }
              }}
            />
          </div>
          {move || {
            let n = count_state();
            let shown = visible.get().min(n);
            (shown < n)
              .then(|| {
                view! {
                  <div class="md-gloss-more">
                    <Button
                      variant=Variant::Outline
                      size=Size::Sm
                      on_click=Callback::new(move |()| {
                        visible.update(|v| *v += PAGE);
                      })
                    >
                      {move || load_more_text(visible.get().min(count_state()), count_state())}
                    </Button>
                  </div>
                }
              })
          }}
        }
        .into_any()
      }}

      <ModernPanelFoot style=PanelFootStyle::Spaced>{move || footnote_text()}</ModernPanelFoot>
    </ModernPanel>
  }
}
