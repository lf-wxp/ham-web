//! 01 下一个竞赛：左卡「下一站 · 按月判定」+ 右卡「最近开赛日 · 按日判定」，并排两个口径。
//!
//! 左卡保留旧的按月判定（第一个不早于本月的开赛月，跨年回到第一站）；右卡按 UPCOMING 首条
//! 与此刻 UTC 计算；两套读数不互相改写。面板头右侧是对齐 UTC 的本机时钟读数（每分钟刷新）。

use ham_web_core::contest_almanac::{CONTESTS, schedule};
use leptos::prelude::*;

use super::gate::CtGate;
use super::labels::{
  clock_text, next_copy_text, next_edition_text, next_wait_text, order_text, pad2,
};
use crate::i18n::{t, tp};
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::{Badge, BadgeTone, TextValue};

#[component]
pub(super) fn CtNextPanel(
  /// 当前时刻（毫秒，每分钟刷新一次）。
  now: RwSignal<i64>,
  /// 当前 UTC 年份（`UPCOMING` 按当年推算）。
  year: i64,
  /// 本机月份（1–12），用于按月判定下一站。
  current_month: u32,
) -> impl IntoView {
  let scheduled = schedule(current_month);
  let next = scheduled[0];
  let contest = &CONTESTS[next.index];
  let total = CONTESTS.len() as u32;
  let wait = next.wait;

  let actions = ViewFn::from(move || {
    view! {
      <span class="md-ct-clock">
        <b class="md-mono">{move || clock_text(now.get())}</b>
        <i class="md-mono">"UTC"</i>
      </span>
    }
  });

  let wait_badge = if wait == 0 {
    view! {
      <Badge class="md-ct-tag-gold">{move || t("contest.this-month")}</Badge>
    }
    .into_any()
  } else {
    view! {
      <Badge>{move || tp("contest.in-about-months", wait, &[&wait.to_string()])}</Badge>
    }
    .into_any()
  };

  view! {
    <ModernPanel
      class="md-ct-next-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-ct-next-title"
      aria_labelledby="md-ct-next-title"
      id="md-ct-next"
      title=TextValue::i18n("knowledge.ct-next-title")
      actions=actions
    >
      <div class="md-ct-next-body">
        <div class="md-ct-next-main">
          <span class="md-ct-next-kicker md-mono">{move || t("knowledge.ct-next-kicker")}</span>
          <div class="md-ct-next-name-row">
            <h3 class="md-ct-next-name">{move || crate::data::core_text_tracked(contest.name)}</h3>
            <span class="md-ct-next-month md-mono">{format!("{} / 12", pad2(next.month))}</span>
          </div>
          <p class="md-ct-next-copy">{move || next_copy_text(wait, next.month, contest.name)}</p>
          <p class="md-ct-next-wait">{move || next_wait_text(wait)}</p>
          <p class="md-ct-next-desc">{move || crate::data::core_text_tracked(contest.desc)}</p>
          <div class="md-ct-next-tags">
            <Badge tone=BadgeTone::Accent>
              {move || next_edition_text(next.month)}
            </Badge>
            {wait_badge}
            <Badge>{move || order_text(1, total)}</Badge>
          </div>
          <p class="md-ct-next-note">{move || t("knowledge.ct-next-note")}</p>
        </div>
        <CtGate now=now year=year />
      </div>
      <ModernPanelFoot>{move || t("knowledge.ct-next-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
