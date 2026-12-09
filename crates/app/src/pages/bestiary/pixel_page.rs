//! 像素风的干扰图鉴：汇总 → 专题条形图 → 专题胶囊 → 两列怪物卡。
//!
//! 版式与迁移前逐像素一致（像素风不改版）：怪物是一块会随血量降低的干扰频谱，
//! 卡片两列等高。现代风的重设计在 `super::modern`，两套皮肤不共享 DOM。

use leptos::prelude::*;

use crate::components::common::{EmptyState, PageContainer, PageHeader};
use crate::i18n::{t, tf};
use crate::icons::IconKind;
use crate::ui::{Button, ButtonLink, Chip, ChipGroup, Size, Variant};
use crate::util::encode_uri_component;

use super::bestiary_state::{BestiaryState, PAGE, topic_of, topic_text};
use super::bestiary_summary::BestiarySummary;
use super::monster_card::MonsterCard;
use super::topic_bars::TopicBars;

/// 像素风的干扰图鉴。
#[component]
pub(super) fn PixelBestiaryPage(state: BestiaryState) -> impl IntoView {
  let now = state.now;
  let alive = state.alive;
  let defeated = state.defeated;
  let due = state.due;
  let topics = state.topics.clone();
  let filter = state.filter;
  let shown = state.shown;
  let total = state.total;
  // 专题条形图取前 5 条；先把纯值算出来，`topics` 随后交给胶囊视图。
  let bars: Vec<(&'static str, &'static str, usize)> = topics
    .iter()
    .take(5)
    .map(|&(key, name, n)| (key, name, n))
    .collect();
  let has_bars = !bars.is_empty();

  let revenge_href = Signal::derive(move || {
    let topic = filter.get();
    if topic.is_empty() {
      "/battle?mode=revenge".to_owned()
    } else {
      format!(
        "/battle?mode=revenge&topic={}",
        encode_uri_component(&topic)
      )
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      {(alive > 0)
        .then(|| {
          view! {
            <ButtonLink href=revenge_href variant=Variant::Default size=Size::Default>
              {move || t("rpg.revenge-all")}
            </ButtonLink>
          }
        })}
      <ButtonLink href="/mistakes" variant=Variant::Outline size=Size::Default>
        {move || t("rpg.classic-list")}
      </ButtonLink>
    }
  });

  // 胶囊只依赖 `topics`（静态）与 `filter`（选中态由 `ChipGroup` 自己订阅），构造一次即可。
  let select = {
    let state = state.clone();
    Callback::new(move |v: String| state.select_topic(v))
  };
  let chips = view! {
    <ChipGroup
      value=filter
      on_change=select
      aria_label=Signal::derive(move || t("rpg.filter-topic"))
    >
      <Chip value="">{move || t("rpg.topic-all")}</Chip>
      {topics
        .iter()
        .map(|&(key, name, n)| {
          view! { <Chip value=key>{move || format!("{} ({n})", topic_text(key, name))}</Chip> }
        })
        .collect_view()}
    </ChipGroup>
  };

  let cards = {
    let state = state.clone();
    move || {
      let topic = filter.get();
      let limit = shown.get();
      let matched = state.matched(&topic, limit);
      let total = total.get();
      let cards = matched
        .into_iter()
        .map(|r| {
          let (key, name) = topic_of(&r);
          view! { <MonsterCard record=r top_key=key top_name=name now=now /> }
        })
        .collect_view();
      view! {
        // `grid-cols-1` 不能省：没有显式列模板时，隐式列按卡片的 min-content 撑开，
        // 而专题名那格是 `truncate`（不换行），英文 / 西语专题名一长整列就比视口宽（实测 320px 溢出 91 / 159px）。
        <ul class="grid grid-cols-1 gap-3 sm:grid-cols-2">{cards}</ul>
        {(total > limit)
          .then(|| {
            view! {
              <div class="flex justify-center">
                <Button
                  variant=Variant::Outline
                  size=Size::Default
                  on_click=Callback::new(move |()| shown.update(|n| *n += PAGE))
                >
                  {move || tf("rpg.show-more", &[&(total - limit).to_string()])}
                </Button>
              </div>
            }
          })}
      }
    }
  };

  view! {
    <PageHeader
      title=Signal::derive(move || t("rpg.bestiary"))
      subtitle=Signal::derive(move || t("rpg.bestiary-subtitle"))
      actions=actions
    />
    <PageContainer>
      {if alive == 0 && defeated == 0 {
        view! {
          <EmptyState
            title=Signal::derive(move || t("rpg.dex-empty"))
            description=Signal::derive(move || t("rpg.dex-empty-hint"))
            icon=IconKind::Trophy
            actions=ViewFn::from(|| {
              view! {
                <ButtonLink href="/map" variant=Variant::Default size=Size::Default>
                  {move || t("rpg.to-map")}
                </ButtonLink>
              }
            })
          />
        }
          .into_any()
      } else {
        view! {
          <BestiarySummary alive=alive defeated=defeated due=due />
          {has_bars.then(|| view! { <TopicBars rows=bars /> })}
          {(alive > 0).then(|| view! { {chips} {cards} })}
        }
          .into_any()
      }}
    </PageContainer>
  }
}
