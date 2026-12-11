//! 现代风每日挑战外壳：页头（眉标 / 标题 / 说明 / 本机保存与日期）+ 题库范围行，
//! 下面是四个节拍之一 —— 今日简报 / 答题控制台 / 结算 / 复盘。
//!
//! 页头不吸顶；答题态的会话条是页内唯一的固定层（`session_bar`）。

use ham_web_core::daily_challenge::{CHALLENGE_COUNT, CHALLENGE_MINUTES};
use leptos::prelude::*;

use crate::i18n::{t, tf};
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, TextValue};

use super::super::DailyState;
use super::bank_scope::BankScope;
use super::brief_panel::BriefPanel;
use super::model::Readings;
use super::record_panel::RecordPanel;
use super::report_panel::ReportPanel;
use super::review_panel::ReviewPanel;
use super::rules_panel::RulesPanel;
use super::running_view::RunningView;
use super::skeleton::DailySkeleton;

/// 现代风每日挑战。
#[component]
pub(crate) fn ModernDailyChallenge(state: DailyState) -> impl IntoView {
  // 卡头左件渲染 `crates/core` 的中文分类名（`core_text_tracked`）：英文 / 西语界面
  // 直接打开本页时要挂一次词典拉取，否则分类名停在中文。
  crate::data::use_knowledge_i18n();
  // 逐题结论与汇总只在这里算一次，答题 / 结算 / 复盘三个节拍共读。
  let readings = Readings::new(state);
  // 日期取 `local_today()` 的 MM.DD（只裁字符串，不加时区 / 日历逻辑）。
  let date_label = Signal::derive(move || super::short_date(&state.today.get_value()));
  let actions = ViewFn::from(move || {
    view! {
      <span class="flex flex-wrap items-center gap-2">
        <Badge>{move || t("rpg.local-data")}</Badge>
        <Badge>{move || date_label.get()}</Badge>
      </span>
    }
  });
  let subtitle = Signal::derive(move || {
    tf(
      "learning.questions-a-day-in",
      &[&CHALLENGE_COUNT.to_string(), &CHALLENGE_MINUTES.to_string()],
    )
  });

  // 四个节拍互斥：加载 → 答题中 → 结算 → 复盘 → 今日简报。
  let body = move || {
    if state.loading.get() {
      return view! { <DailySkeleton /> }.into_any();
    }
    if state.started.get() {
      return view! { <RunningView state=state readings=readings /> }.into_any();
    }
    if state.finished.get() {
      return view! { <ReportPanel state=state readings=readings /> }.into_any();
    }
    if state.reviewing.get() {
      return view! { <ReviewPanel state=state readings=readings /> }.into_any();
    }
    view! {
      <div class="md-daily-grid">
        <div class="md-daily-main">
          <BriefPanel state=state />
        </div>
        <aside class="md-daily-rail">
          <RecordPanel state=state />
          <RulesPanel />
        </aside>
      </div>
    }
    .into_any()
  };

  view! {
    <div class="md-root">
      <div class="md-page">
        <ModernPageHead
          kicker=TextValue::i18n("learning.daily-kicker")
          title=Signal::derive(move || t("learning.daily-challenge"))
          subtitle=subtitle
          actions=actions
        >
          <BankScope state=state />
        </ModernPageHead>
        <div class="md-daily">{body}</div>
      </div>
    </div>
  }
}
