use ham_web_core::glossary::GlossaryEntry;
use ham_web_core::qcode::{SlangGroup, filter_indices};
use leptos::prelude::*;
use leptos_router::hooks::use_query_map;

use crate::components::common::{EmptyState, PageContainer, PageHeader};
use crate::icons::{Icon, IconKind};
use crate::ui::{Chip, ChipGroup, Input, InputType, Stat, card_title_class};

use super::qcode_quiz::QCodeQuiz;
use super::qcode_reverse_quiz::QCodeReverseQuiz;
use super::slang_card::SlangCard;
use crate::i18n::t;

/// 分组名与提示（页面文案；分组规则本身在 `ham_web_core::qcode`）。
const fn label(group: SlangGroup) -> &'static str {
  match group {
    SlangGroup::QCode => "Q 简语",
    SlangGroup::Abbrev => "通联缩语",
    SlangGroup::Phrase => "通联用语",
  }
}

const fn hint(group: SlangGroup) -> &'static str {
  match group {
    SlangGroup::QCode => "ITU 三字母简语，可兼作问句或陈述句",
    SlangGroup::Abbrev => "CW 与话音通联常用缩语、信号报告",
    SlangGroup::Phrase => "通联中常用的语音拼读与电码",
  }
}

const GROUPS: &[SlangGroup] = &SlangGroup::ALL;

/// 简语速查主体：分组列表、搜索与「常用 / 全部」切换。
#[component]
pub(crate) fn QCodeView(entries: &'static [GlossaryEntry]) -> impl IntoView {
  let query = use_query_map();
  let kw = RwSignal::new(String::new());
  // 默认展示「常用」，可切换为「全部」
  let common_only = RwSignal::new(true);

  // 支持 /q-code?q=QRM 直接搜索
  Effect::new(move |_| {
    if let Some(q) = query.with(|q| q.get("q")) {
      kw.set(q);
    }
  });

  let qcode = Memo::new(move |_| {
    let q = kw.with(|k| k.trim().to_lowercase());
    filter_indices(entries, &q, SlangGroup::QCode, common_only.get())
  });
  let abbrev = Memo::new(move |_| {
    let q = kw.with(|k| k.trim().to_lowercase());
    filter_indices(entries, &q, SlangGroup::Abbrev, common_only.get())
  });
  let phrase = Memo::new(move |_| {
    let q = kw.with(|k| k.trim().to_lowercase());
    filter_indices(entries, &q, SlangGroup::Phrase, common_only.get())
  });
  let lists = [qcode, abbrev, phrase];

  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.q-codes-title")
        subtitle=move || t("knowledge.q-codes-cw-abbreviations")
        actions=ViewFn::from(move || {
          view! {
            <ChipGroup
              value=Signal::derive(move || if common_only.get() { "common" } else { "all" }.to_owned())
              on_change=Callback::new(move |v: String| common_only.set(v == "common"))
              aria_label=Signal::derive(move || t("morse.scope"))
            >
              <Chip value="common".to_owned()>
                {view! { {move || t("knowledge.common")} }.into_any()}
              </Chip>
              <Chip value="all".to_owned()>
                {view! { {move || t("exam.all")} }.into_any()}
              </Chip>
            </ChipGroup>

            <Input
              value=kw
              on_change=Callback::new(move |v: String| kw.set(v))
              kind=InputType::Search
              aria_label=Signal::derive(move || t("shell.search"))
              placeholder=Signal::derive(move || t("knowledge.search-code-meaning"))
              prefix=move || view! { <Icon kind=IconKind::Search /> }
              clearable=true
              class="w-56"
            />
          }
        })
      />

      <PageContainer class="space-y-0">
        <div class="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label=Signal::derive(move || t("knowledge.q-codes")) value=Signal::derive(move || qcode.with(Vec::len)) />
          <Stat label=Signal::derive(move || t("knowledge.contact-abbreviations")) value=Signal::derive(move || abbrev.with(Vec::len)) />
          <Stat label=Signal::derive(move || t("knowledge.contact-phrases")) value=Signal::derive(move || phrase.with(Vec::len)) />
          <Stat
            label=Signal::derive(move || t("knowledge.current-matches"))
            value=Signal::derive(move || lists.iter().map(|l| l.with(Vec::len)).sum::<usize>())
          />
        </div>

        <QCodeQuiz entries=entries />

        <QCodeReverseQuiz entries=entries />

        {GROUPS
          .iter()
          .zip(lists)
          .map(|(&group, list)| {
            view! {
              <section class="mb-8 last:mb-0">
                <div class="mb-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <h2 class=card_title_class("")>{move || crate::data::core_text_tracked(label(group))}</h2>
                  <span class="text-xs text-muted-foreground">{move || crate::data::core_text_tracked(hint(group))}</span>
                  <span class="ml-auto text-xs tabular-nums text-muted-foreground">
                    {move || list.with(Vec::len)}
                  </span>
                </div>
                {move || {
                  list.with(|items| {
                    if items.is_empty() {
                      view! {
                        <EmptyState
                          icon=IconKind::Search
                          title=Signal::derive(move || t("knowledge.no-matching-codes"))
                        />
                      }
                      .into_any()
                    } else {
                      view! {
                        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {items
                            .iter()
                            .map(|&i| view! { <SlangCard entry=&entries[i] /> })
                            .collect_view()}
                        </div>
                      }
                      .into_any()
                    }
                  })
                }}
              </section>
            }
          })
          .collect_view()}
      </PageContainer>
    </div>
  }
}
