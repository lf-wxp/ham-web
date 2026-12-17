use std::collections::HashMap;

use ham_web_core::categories::TOP_CATEGORIES;
use ham_web_core::glossary::{GlossaryEntry, OTHER_CATEGORY};
use leptos::prelude::*;

use crate::components::common::{
  EmptyState, LoadMore, PageContainer, PageHeader, ResultCount, StickyPanel,
};
use crate::icons::{Icon, IconKind};
use crate::ui::{
  Button, ChipToggle, Directory, DirectorySubItem, Input, InputType, MobileNavDrawer, Size, Variant,
};

use super::stat::Stat;
use super::state::GlossaryState;
use super::term_card::TermCard;
use super::{
  ALL, CARD_STEP, FIRST_CARDS, LEXICON_ID, PAGE, SEARCH_ID, category_meta, focus_search,
  scroll_to_lexicon,
};
use crate::i18n::t;

/// 术语表主体（像素风）：搜索、分类筛选与词条列表。
#[component]
pub(crate) fn GlossaryView(entries: &'static [GlossaryEntry]) -> impl IntoView {
  let state = GlossaryState::new(entries);
  let kw = state.kw;
  let cat = state.cat;
  let abbr_only = state.abbr_only;
  let visible = state.visible;
  let hit_map = state.hit_map;
  let banks_unavailable = state.banks_unavailable;
  let base = state.base;
  let base_len = state.base_len;
  let cat_count = state.cat_count;
  let filtered = state.filtered;

  let abbr_count = Memo::new(move |_| {
    base.with(|idx| {
      idx
        .iter()
        .filter(|&&i| entries[i].abbreviation().is_some())
        .count()
    })
  });
  let category_total = Memo::new(move |_| cat_count.with(HashMap::len));

  let select_cat = Callback::new(move |key: String| state.set_category(key));
  let on_input = Callback::new(move |v: String| state.set_keyword(v));
  let on_abbr = Callback::new(move |v: bool| state.set_abbr_only(v));
  let on_clear = Callback::new(move |()| {
    state.clear_filters();
    focus_search();
  });
  let jump_to = Callback::new(move |term: String| {
    state.jump_to(term);
    crate::after_paint::after_next_paint(scroll_to_lexicon);
  });

  // 移动端分类抽屉的开关：选中分类后要主动收起。
  let cat_open = RwSignal::new(false);

  // 侧栏与移动端分类条共用的分类列表（仅显示有词条的分类）
  let categories = move || {
    let mut keys: Vec<&'static str> = TOP_CATEGORIES.iter().map(|c| c.key).collect();
    keys.push(OTHER_CATEGORY);
    keys.retain(|k| cat_count.with(|m| m.get(k).copied().unwrap_or(0)) > 0);
    keys
  };

  // 分类列表（像素风侧栏与移动端抽屉共用）。
  let category_tree = move || {
    view! {
      <Directory bare=true aria_label=Signal::derive(move || t("knowledge.term-categories"))>
        <DirectorySubItem
          label=Signal::derive(move || t("knowledge.all-terms"))
          leading_class="bg-foreground/60"
          count=Signal::derive(move || base_len.get())
          active=Signal::derive(move || cat.with(|c| c == ALL))
          on_click=Callback::new(move |_| {
            select_cat.run(ALL.to_owned());
            cat_open.set(false);
          })
        />
        {categories()
          .into_iter()
          .map(|key| {
            let (name, cat_tone) = category_meta(key);
            let dot = cat_tone.map_or("bg-muted", crate::tone::dot);
            view! {
              <DirectorySubItem
                label=Signal::derive(move || crate::data::core_text_tracked(name))
                tip=Signal::derive(move || crate::data::core_text_tracked(name))
                leading_class=dot
                count=Signal::derive(move || {
                  cat_count.with(|m| m.get(key).copied().unwrap_or(0))
                })
                active=Signal::derive(move || cat.with(|c| c == key))
                on_click=Callback::new(move |_| {
                  select_cat.run(key.to_owned());
                  cat_open.set(false);
                })
              />
            }
          })
          .collect_view()}
      </Directory>
    }
  };

  // 当前要显示的卡片（词条下标）。首帧只放 `FIRST_CARDS` 张，之后每帧补 `CARD_STEP` 张
  // 直到 `visible`；筛选变化按新的 `filtered` 重新分批，加载更多从上一批终点续跑。
  let card_cap = RwSignal::new(FIRST_CARDS);
  let grow_target = Memo::new(move |_| visible.get());
  crate::after_paint::grow_cap_paged(
    card_cap,
    CARD_STEP,
    FIRST_CARDS,
    PAGE,
    grow_target,
    filtered,
  );
  let shown_ids = move || {
    filtered.with(|f| {
      f.iter()
        .copied()
        .take(visible.get().min(card_cap.get()))
        .collect::<Vec<usize>>()
    })
  };
  // 键是 `entries` 里的下标，`entries` 是编译进来的 `&'static` 切片，不会被替换，键永远指向同一个词条。

  let list = move || {
    let total = filtered.with(Vec::len);
    if total == 0 {
      return view! {
        <EmptyState
          icon=IconKind::Search
          title=Signal::derive(move || t("knowledge.no-matching-terms"))
          actions=ViewFn::from(move || {
            view! {
              <Button
                variant=Variant::Outline
                size=Size::Sm
                on_click=on_clear
              >
                {move || t("knowledge.glossary-clear-filters")}
              </Button>
            }
          })
        />
      }
      .into_any();
    }
    view! {
      <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <For
          each=shown_ids
          key=|i| *i
          children=move |i| {
            view! {
              <TermCard
                entry=&entries[i]
                hits=hit_map
                banks_unavailable=banks_unavailable
                on_jump=jump_to
              />
            }
          }
        />
      </div>
      <LoadMore visible=visible total=total step=PAGE />
    }
    .into_any()
  };

  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.glossary")
        subtitle=move || t("knowledge.common-ham-terms-english")
        actions=ViewFn::from(move || {
          view! {
            <Input
              value=kw
              on_change=on_input
              kind=InputType::Search
              id=SEARCH_ID.to_owned()
              placeholder=Signal::derive(move || t("knowledge.search-terms-abbreviations-explanations"))
              prefix=move || view! { <Icon kind=IconKind::Search /> }
              clearable=true
              class="w-56"
            />

            <ChipToggle active=abbr_only on_change=on_abbr>
              {view! { {move || t("knowledge.english-abbreviations-only")} }.into_any()}
            </ChipToggle>
          }
        })
      />

      <PageContainer class="space-y-0 grid grid-cols-1 gap-5 md:grid-cols-[240px_1fr]">
        <aside class="hidden md:block">
          <StickyPanel class=crate::kit::card_class_with("max-h-[calc(100svh-var(--sticky-top)-16px)] overflow-y-auto overscroll-contain p-2")>
            {category_tree()}
          </StickyPanel>
        </aside>

        <MobileNavDrawer
          open=cat_open
          title=Signal::derive(move || t("knowledge.term-categories"))
          button_label=Signal::derive(move || t("knowledge.term-categories"))
          icon=IconKind::SlidersHorizontal
          class="md:hidden"
        >
          {category_tree()}
        </MobileNavDrawer>

        <div class="min-w-0" id=LEXICON_ID tabindex="-1">
          <div class="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label=Signal::derive(move || t("knowledge.total-terms")) value=Signal::derive(move || base_len.get()) />
            <Stat label=Signal::derive(move || t("knowledge.english-abbreviations")) value=abbr_count />
            <Stat label=Signal::derive(move || t("knowledge.term-categories")) value=category_total />
            <Stat label=Signal::derive(move || t("exam.current-filter")) value=Signal::derive(move || filtered.with(Vec::len)) />
          </div>
          // 筛选改变后播报一句「共 N 条」：`Stat` 里的数字读屏不会自动重念。
          <ResultCount count=Signal::derive(move || filtered.with(Vec::len)) />
          {list}
        </div>
      </PageContainer>
    </div>
  }
  .into_any()
}
