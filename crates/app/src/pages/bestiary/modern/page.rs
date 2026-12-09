//! 现代风图鉴页外壳：页头 → 4/8 双栏（左栏读数 / 专题，右栏工具条 / 档案）。
//!
//! 页头只在右侧给「经典错题列表」；主 CTA「排查到期干扰」跟着筛选走，落在右栏工具条里。
//! 两种零数据状态各占整块：从未遇到干扰 → 空图鉴；活跃为 0 但已消除 > 0 → 全部消除。

use leptos::prelude::*;

use crate::i18n::{t, tf};
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, BadgeTone, ButtonLink, Size, Variant};

use super::super::bestiary_state::BestiaryState;
use super::archive_panel::ArchivePanel;
use super::archive_toolbar::ArchiveToolbar;
use super::cleared_state::DexClearedState;
use super::dex_panel::DexPanel;
use super::empty_state::DexEmptyState;
use super::topic_panel::TopicPanel;

/// 现代风干扰图鉴。
#[component]
pub(in crate::pages::bestiary) fn ModernBestiaryPage(state: BestiaryState) -> impl IntoView {
  let due = state.due;
  let due_tone = if due > 0 {
    BadgeTone::Accent
  } else {
    BadgeTone::Neutral
  };
  // 页头右侧：数据全部本地 + 到期数（为 0 也显示，避免用户以为没加载出来）。
  let head_badge = ViewFn::from(move || {
    view! {
      <span class="flex flex-wrap items-center gap-2">
        <Badge>{move || t("rpg.local-data")}</Badge>
        <Badge tone=due_tone>{move || tf("rpg.dex-due-badge", &[&due.to_string()])}</Badge>
      </span>
    }
  });
  let head_actions = ViewFn::from(|| {
    view! {
      <ButtonLink href="/mistakes" variant=Variant::Outline size=Size::Default>
        {move || t("rpg.classic-list")}
      </ButtonLink>
    }
  });

  let body = if state.alive == 0 && state.defeated == 0 {
    view! { <DexEmptyState /> }.into_any()
  } else if state.alive == 0 {
    view! {
      <div class="md-dex-grid">
        <div class="md-dex-rail">
          <DexPanel state=state.clone() />
        </div>
        <div class="md-dex-archive">
          <DexClearedState />
        </div>
      </div>
    }
    .into_any()
  } else {
    view! {
      <div class="md-dex-grid">
        <div class="md-dex-rail">
          <DexPanel state=state.clone() />
          <TopicPanel state=state.clone() />
        </div>
        <div id="dex-archive" class="md-dex-archive">
          <ArchiveToolbar state=state.clone() />
          <ArchivePanel state=state.clone() />
        </div>
      </div>
    }
    .into_any()
  };

  view! {
    <div class="md-root">
      <div class="md-page">
        <ModernPageHead
          kicker=Signal::derive(move || t("rpg.dex-kicker"))
          title=Signal::derive(move || t("rpg.bestiary"))
          subtitle=Signal::derive(move || t("rpg.bestiary-subtitle"))
          badge=head_badge
          actions=head_actions
        />
        <div class="pt-3.5">{body}</div>
      </div>
    </div>
  }
}
