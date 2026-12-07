//! 通联路线（像素风）：保留原来的单列布局，数据装载与现代风同一份（`model.rs`）。
//!
//! 现代风按设计板重画在 `modern_page.rs`；这里不跟设计板改版，只把装载逻辑收进 `model`，
//! 避免两套皮肤各算一遍关卡状态。

use leptos::prelude::*;

use super::model::use_quest_data;
use super::next_quest::NextQuest;
use super::stage_node::StageNode;
use crate::components::common::{ErrorState, PageContainer, PageHeader, Skeleton};
use crate::i18n::{bank_class, t, tf};
use crate::pages::bank_href;
use crate::ui::{Chip, ChipGroup};
use crate::util::encode_uri_component;

/// 通联路线页（像素风）。
#[component]
pub(super) fn PixelQuestMapPage() -> impl IntoView {
  let quest = use_quest_data();

  let bank_chips = move || {
    view! {
      <ChipGroup
        value=Signal::derive(move || quest.bank.get().as_str().to_owned())
        on_change=quest.switch_bank
        aria_label=Signal::derive(|| t("exam.bank-class"))
      >
        {ham_web_core::Bank::ALL
          .into_iter()
          .map(|b| {
            view! { <Chip value=b.as_str()>{move || bank_class(b.as_str())}</Chip> }
          })
          .collect_view()}
      </ChipGroup>
    }
  };

  let body = move || {
    if quest.failed.get() {
      return view! {
        <ErrorState
          title=Signal::derive(|| t("rpg.load-failed"))
          retry_label=Signal::derive(|| t("rpg.retry"))
          on_retry=Callback::new(move |()| quest.attempt.update(|n| *n += 1))
        />
      }
      .into_any();
    }
    let Some(data) = quest.map.get() else {
      return view! {
        <div class="pxl-window space-y-3 p-4" aria-live="polite">
          <span class="sr-only">{move || t("common.loading")}</span>
          <Skeleton class="h-4 w-2/5" />
          <Skeleton class="h-4 w-3/5" />
        </div>
      }
      .into_any();
    };
    if data.stages.is_empty() {
      return view! {
        <div class="pxl-window p-4">{move || t("rpg.map-empty")}</div>
      }
      .into_any();
    }

    let (bank, version) = (quest.bank.get_untracked(), quest.version.get_untracked());
    let route = data.summary();
    // 推荐关：第一个「可挑战」的关；全部通关后为 `None`，引导去打 Boss。
    let next = route.next.map(|i| data.stages[i]);

    let nodes = data
      .stages
      .iter()
      .zip(&data.states)
      .enumerate()
      .map(|(i, (stage, state))| {
        let href = format!(
          "{}&stage={}",
          bank_href("/battle", version.as_deref(), bank),
          encode_uri_component(stage.key)
        );
        view! { <StageNode index=i stage=*stage state=*state href=href /> }
      })
      .collect_view();

    view! {
      <p class="pxl-label text-xs text-muted-foreground" aria-live="polite">
        {tf(
          "rpg.map-summary",
          &[
            &route.cleared.to_string(),
            &route.total.to_string(),
            &route.stars.to_string(),
            &route.star_total().to_string(),
          ],
        )}
      </p>
      <NextQuest stage=next bank=bank version=version />
      <ol class="space-y-3" aria-label=move || t("rpg.quest-map")>
        {nodes}
      </ol>
    }
    .into_any()
  };

  view! {
    <PageHeader
      title=Signal::derive(|| t("rpg.quest-map"))
      subtitle=Signal::derive(|| t("rpg.map-subtitle"))
      actions=ViewFn::from(move || {
        view! { <div class="flex flex-wrap gap-2">{bank_chips}</div> }
      })
    />
    <PageContainer>{body}</PageContainer>
  }
}
