//! 结算（finished）：左栏本次得分 / 答对答错未答 / 逐题对错条 / 两个出口，
//! 右栏今日打卡（成绩已计入）与连击。
//!
//! 分数只出现一次；逐题条与分类计数都由本次 `answers` + `questions` 派生，
//! 不新增存储，刷新后随本轮作答一起消失。

use leptos::prelude::*;

use crate::i18n::{bank_class, t, tf};
use crate::kit_modern::{ModernPanel, ModernVerdictStrip};
use crate::ui::{Button, Size, TextValue, Variant};

use super::super::DailyState;
use super::checkin_panel::CheckinPanel;
use super::model::{Readings, Tally};

/// 结算。
#[component]
pub(super) fn ReportPanel(state: DailyState, readings: Readings) -> impl IntoView {
  // 交卷（含到点自动交卷）后把焦点交给结算区：答题视图（交卷按钮、正在作答的选项）
  // 随之整体卸载，不接手焦点的话它会掉回 `body`，键盘 / 读屏用户要从头再找一遍结果。
  let root = NodeRef::<leptos::html::Div>::new();
  Effect::new(move |_| {
    if let Some(el) = root.get() {
      let _ = el.focus();
    }
  });

  let Readings { verdicts, tally } = readings;
  let score = Signal::derive(move || tally.with(|t| t.right));
  let total = Signal::derive(move || tally.with(|t| t.total()));
  let percent = Signal::derive(move || format!("{}%", tally.with(|t| t.percent())));
  let breakdown = Signal::derive(move || {
    let Tally {
      right,
      wrong,
      blank,
    } = tally.get();
    tf(
      "learning.daily-breakdown",
      &[&right.to_string(), &wrong.to_string(), &blank.to_string()],
    )
  });
  let meta = Signal::derive(move || {
    format!(
      "{} · {}",
      bank_class(state.bank.get().as_str()),
      super::short_date(&state.today.get_value())
    )
  });

  view! {
    <div class="md-daily-grid">
      <div class="md-daily-main">
        <ModernPanel title=TextValue::i18n("learning.daily-report") meta=TextValue::from(meta)>
          <div class="md-daily-report" tabindex="-1" node_ref=root>
            <span class="md-label">{move || t("learning.daily-report-kicker")}</span>
            <div class="md-daily-score">
              <b>{move || score.get()}</b>
              <small>" / " {move || total.get()}</small>
              <em>{move || percent.get()}</em>
            </div>
            <p class="md-daily-breakdown">{move || breakdown.get()}</p>
            <ModernVerdictStrip
              verdicts=verdicts
              label=TextValue::i18n("learning.daily-verdict-label")
            />
            <div class="md-daily-actions">
              <Button
                variant=Variant::Default
                size=Size::Default
                on_click=state.show_review
              >
                {move || t("learning.view-questions")}
              </Button>
              <Button
                variant=Variant::Outline
                size=Size::Default
                on_click=state.start
              >
                {move || t("learning.try-again")}
              </Button>
            </div>
          </div>
        </ModernPanel>
      </div>
      <aside class="md-daily-rail">
        <CheckinPanel state=state tally=tally />
      </aside>
    </div>
  }
}
