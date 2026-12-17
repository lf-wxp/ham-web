//! 术语表页面壳（现代风）：状态与派生集合来自共享的 [`GlossaryState`]，这里只组织检索台视图。
//!
//! 首帧只建 [`FIRST_CARDS`] 条词条，之后每帧补 [`CARD_STEP`] 条直到 [`PAGE`]；
//! 题库出现次数由共享状态在首帧后每帧统计 6 个术语，结果在本次会话缓存。
//! 词条按下标键控（`<ForEnumerate>`）：补齐时已建好的行不重建，只追加新的；编号随结果位置更新。

use ham_web_core::glossary::GlossaryEntry;
use leptos::prelude::*;

use super::super::state::GlossaryState;
use super::super::{CARD_STEP, FIRST_CARDS, PAGE};
use super::head::GlossaryHead;
use super::lexicon::GlossaryLexicon;
use super::query::GlossaryQuery;
use super::rail::GlossaryRail;
use super::{abbr_total, focus_search, listed_categories, scroll_to_lexicon, total_terms};

#[component]
pub(super) fn ModernGlossary(entries: &'static [GlossaryEntry]) -> impl IntoView {
  let state = GlossaryState::new(entries);

  // 首帧只建 FIRST_CARDS 条，之后每帧补 CARD_STEP 条直到 visible；
  // 加载更多抬高 visible 后从上一批终点续跑，筛选变化按新的 filtered 重新分批。
  let card_cap = RwSignal::new(FIRST_CARDS);
  let grow_target = Memo::new(move |_| state.visible.get());
  crate::after_paint::grow_cap_paged(
    card_cap,
    CARD_STEP,
    FIRST_CARDS,
    PAGE,
    grow_target,
    state.filtered,
  );

  let on_input = Callback::new(move |v: String| state.set_keyword(v));
  let on_abbr = Callback::new(move |v: bool| state.set_abbr_only(v));
  let on_cat = Callback::new(move |key: String| state.set_category(key));
  let on_clear = Callback::new(move |()| {
    state.clear_filters();
    focus_search();
  });
  let on_jump = Callback::new(move |term: String| {
    state.jump_to(term);
    crate::after_paint::after_next_paint(scroll_to_lexicon);
  });

  let total = total_terms(entries);
  let abbr_total = abbr_total(entries);
  let category_total = listed_categories().len();

  view! {
    <div class="md-root">
      <div class="md-page md-gloss-page">
        <GlossaryHead
          total=total
          abbr_total=abbr_total
          category_total=category_total
        />
        <GlossaryQuery
          kw=state.kw
          on_input=on_input
          abbr_only=state.abbr_only
          on_abbr=on_abbr
          abbr_total=abbr_total
          cat=state.cat
          on_cat=on_cat
          base_len=state.base_len
          cat_count=state.cat_count
        />
        <div class="md-gloss-grid">
          <GlossaryRail
            cat=state.cat
            on_cat=on_cat
            base_len=state.base_len
            cat_count=state.cat_count
            total=total
            abbr_total=abbr_total
            category_total=category_total
          />
          <GlossaryLexicon
            entries=entries
            filtered=state.filtered
            base_len=state.base_len
            cat=state.cat
            visible=state.visible
            card_cap=card_cap
            hit_map=state.hit_map
            banks_unavailable=state.banks_unavailable
            on_jump=on_jump
            on_clear=on_clear
            total=total
            category_total=category_total
          />
        </div>
      </div>
    </div>
  }
}
