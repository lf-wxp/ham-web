//! 通联路线（现代风）：按设计板 `docs/design/modern/s9/src/pages/quest.js` 落地。
//!
//! 版式：页头（路线进度 / 信号格标签）→ 题库胶囊 + 本地数据灯 → 关卡带 →
//! 7fr/5fr 双栏（下一站 + 信号格规则 / 关卡状态 + 路线提示）→ 数据来源说明。
//! 关卡带与四个面板的数据都来自 [`model::use_quest_data`]；像素风分支在 `pixel_page.rs`，
//! 两套 DOM 不共享结构。

use ham_web_core::Bank;
use ham_web_core::rpg::StageState;
use leptos::prelude::*;

use super::model::{self, station_name};
use super::next_panel::NextPanel;
use super::route_panel::RoutePanel;
use super::save_panel::SavePanel;
use super::stars_panel::StarsPanel;
use crate::components::common::{EmptyState, ErrorState};
use crate::i18n::{bank_class, t, tf, tp};
use crate::kit_modern::{
  LedKind, ModernLed, ModernPageHead, ModernStageFlow, StageFlowItem, StageFlowState,
};
use crate::pages::bank_href;
use crate::ui::{Badge, BadgeTone, Chip, ChipGroup};
use crate::util::encode_uri_component;

/// 通联路线页（现代风）。
#[component]
pub(super) fn ModernQuestMapPage() -> impl IntoView {
  let quest = model::use_quest_data();

  // 页头右上角两枚标签：已通联站数 / 信号格。装载完成前整组隐藏，
  // 不显示 `0 / 10` 这种「还没读到就下结论」的读数。
  let summary = Memo::new(move |_| quest.map.get().map(|data| data.summary()));

  // 关卡带的行：站序 / 短名 / 状态 / 题量 / 信号格 / 链接。`t()` 与 `tp()` 在 Memo 里，
  // 切语言时整组重建，站名与状态文字不会停在旧语言。
  let flow = Memo::new(move |_| {
    let Some(data) = quest.map.get() else {
      return Vec::new();
    };
    let (version, bank) = (quest.version.get(), quest.bank.get());
    data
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
        let meta = tp(
          "rpg.stage-questions",
          stage.count,
          &[&stage.count.to_string()],
        );
        let (state, state_text) = match state {
          StageState::Locked => (StageFlowState::Locked, t("learning.locked")),
          StageState::Open => (StageFlowState::Open { href }, t("rpg.stage-open")),
          StageState::Cleared(n) => (
            StageFlowState::Cleared {
              href,
              lit: *n,
              label: tf("rpg.stars-value", &[&n.to_string()]),
            },
            t("rpg.stage-cleared"),
          ),
        };
        StageFlowItem {
          number: i + 1,
          name: station_name(stage),
          state,
          state_text,
          meta,
        }
      })
      .collect()
  });

  let bank_chips = move || {
    view! {
      <ChipGroup
        value=Signal::derive(move || quest.bank.get().as_str().to_owned())
        on_change=quest.switch_bank
        aria_label=Signal::derive(|| t("exam.bank-class"))
      >
        {Bank::ALL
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
        <div class="md-panel" aria-live="polite">
          <span class="sr-only">{move || t("common.loading")}</span>
          <div class="md-skel md-skel-line" style="width: 38%"></div>
          <div class="md-skel md-skel-line mt-3" style="width: 62%"></div>
        </div>
      }
      .into_any();
    };
    if data.stages.is_empty() {
      return view! { <EmptyState title=Signal::derive(|| t("rpg.map-empty")) /> }.into_any();
    }

    let (bank, version) = (quest.bank.get_untracked(), quest.version.get_untracked());
    let route = data.summary();
    let next = route.next.map(|i| data.stages[i]);
    // 下一站的站序；全部通关时停在最后一站，不显示 `STAGE 00`。
    let next_no = route.next.map_or(route.total, |i| i + 1);
    let after_next = route.next.and_then(|i| data.stages.get(i + 1)).copied();

    view! {
      <ModernStageFlow
        items=flow
        aria_label=Signal::derive(|| t("rpg.quest-map"))
      />
      <div class="md-cols-7-5">
        <div class="flex flex-col gap-3.5">
          <NextPanel
            stage=next
            stage_no=next_no
            bank=bank
            version=version.clone()
          />
          <StarsPanel />
        </div>
        <div class="flex flex-col gap-3.5">
          <SavePanel summary=route />
          <RoutePanel now=next next=after_next total=route.total />
        </div>
      </div>
      <p class="md-muted md-sm">{move || t("rpg.data-note")}</p>
    }
    .into_any()
  };

  view! {
    <div class="md-root">
      <div class="md-page">
        <ModernPageHead
          title=Signal::derive(|| t("rpg.quest-map"))
          subtitle=Signal::derive(|| t("rpg.map-subtitle"))
          actions=ViewFn::from(move || {
            view! {
              <div
                class="flex flex-wrap items-center gap-2"
                hidden=move || summary.get().is_none()
              >
                <Badge tone=BadgeTone::Accent>
                  {move || {
                    summary
                      .get()
                      .map_or_else(String::new, |r| {
                        tf(
                          "rpg.quest-tag",
                          &[&r.cleared.to_string(), &r.total.to_string()],
                        )
                      })
                  }}
                </Badge>
                <Badge>
                  {move || {
                    summary
                      .get()
                      .map_or_else(String::new, |r| {
                        tf(
                          "rpg.stars-tag",
                          &[&r.stars.to_string(), &r.star_total().to_string()],
                        )
                      })
                  }}
                </Badge>
              </div>
            }
          })
        />
        <div class="flex flex-col gap-4">
          <div class="flex flex-col gap-2">
            <div class="md-chip-row">
              {bank_chips}
              <ModernLed kind=LedKind::Info>{move || t("rpg.local-data")}</ModernLed>
            </div>
            <p class="md-muted md-sm">{move || t("rpg.bank-note")}</p>
          </div>
          {body}
        </div>
      </div>
    </div>
  }
}
