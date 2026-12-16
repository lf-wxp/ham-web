//! 备考计划条（A）：左侧倒计时读数与阶段，右侧考试日期 / 报考类别 / 每日提醒。

use ham_web_core::Bank;
use ham_web_core::study_plan::{DailyGoal, Phase, StudyPlan, day_number, phase_for, weekday_index};
use leptos::prelude::*;

use crate::i18n::{t, tf, tp_around};
use crate::kit_modern::ModernPanel;
use crate::ui::{Badge, BadgeTone, Chip, ChipGroup, DatePicker, Field, TextValue, TimePicker};

use super::weekday_key;

#[component]
pub(super) fn PlanPanel(
  plan: RwSignal<StudyPlan>,
  bank: Memo<Bank>,
  days_left: Memo<Option<i64>>,
  goal: Memo<Option<DailyGoal>>,
  on_change: Callback<StudyPlan>,
) -> impl IntoView {
  let date_value = Signal::derive(move || plan.with(|p| p.target_date.clone()));
  let time_value = Signal::derive(move || plan.with(|p| p.reminder_time.clone()));
  let bank_value = Signal::derive(move || bank.get().as_str().to_owned());

  let on_date = Callback::new(move |v: String| {
    let mut next = plan.get_untracked();
    next.target_date = v;
    on_change.run(next);
  });
  let on_bank = Callback::new(move |v: String| {
    if let Ok(b) = v.parse::<Bank>() {
      let mut next = plan.get_untracked();
      next.bank = Some(b);
      on_change.run(next);
    }
  });
  let on_time = Callback::new(move |v: String| {
    let mut next = plan.get_untracked();
    next.reminder_time = v;
    on_change.run(next);
  });

  let readout = move || {
    let target = plan.with(|p| p.target_date.clone());
    let b = bank.get();
    let label = tf("learning.countdown-label", &[&b.to_string()]);
    if target.trim().is_empty() {
      return view! {
        <div class="md-scal-plan-readout">
          <div class="md-scal-empty-title">{move || t("learning.plan-empty-title")}</div>
          <p class="md-scal-empty-hint">{move || t("learning.plan-empty-hint")}</p>
        </div>
      }
      .into_any();
    }
    let Some(days) = days_left.get() else {
      return view! {
        <div class="md-scal-plan-readout">
          <div class="md-scal-empty-title">{move || t("learning.plan-invalid-title")}</div>
          <p class="md-scal-empty-hint">{move || t("learning.plan-empty-hint")}</p>
        </div>
      }
      .into_any();
    };
    let target_n = day_number(&target);
    let weekday = target_n
      .map(|n| t(weekday_key(weekday_index(n))))
      .unwrap_or_default();
    let date_line = format!("{target} {weekday}");
    if days < 0 {
      return view! {
        <div class="md-scal-plan-readout">
          <div class="md-scal-count">
            <span class="md-scal-count-label">{label}</span>
            <span class="md-scal-count-line">
              <b class="md-scal-count-value">{move || t("learning.passed")}</b>
            </span>
          </div>
          <div class="md-scal-plan-meta">
            <span class="md-mono">{date_line}</span>
            <span class="md-scal-plan-hint">{move || t("learning.plan-over-hint")}</span>
          </div>
        </div>
      }
      .into_any();
    }
    let unit = tp_around("common.days", days as u32).1.trim().to_owned();
    // 题库未加载时也给出阶段：已过 / 考试当天由天数决定，其余回退到学习期。
    let phase = goal
      .get()
      .map_or_else(|| phase_for(days, None), |g| g.phase);
    let (tone, phase_key) = match phase {
      Phase::Learn => (BadgeTone::Blue, "learning.phase-learn"),
      Phase::Sprint => (BadgeTone::Accent, "learning.phase-sprint"),
      Phase::ExamDay => (BadgeTone::Accent, "learning.exam-day"),
      Phase::Over => (BadgeTone::Neutral, "learning.passed"),
    };
    view! {
      <div class="md-scal-plan-readout">
        <div class="md-scal-count">
          <span class="md-scal-count-label">{label}</span>
          <span class="md-scal-count-line">
            <b class="md-scal-count-value">{days}</b>
            <span class="md-scal-count-unit">{unit}</span>
          </span>
        </div>
        <div class="md-scal-plan-meta">
          <span class="md-mono">{date_line}</span>
          <Badge tone=tone>{move || t(phase_key)}</Badge>
        </div>
      </div>
    }
    .into_any()
  };

  view! {
    <ModernPanel id="plan" class="md-scal-plan" title=TextValue::i18n("common.study-plan")>
      <div class="md-scal-plan-grid">
        {readout}
        <div class="md-scal-fields">
          <Field label=TextValue::i18n("common.exam-date") r#for="plan-date">
            <DatePicker id="plan-date" value=date_value on_change=on_date />
          </Field>
          <Field label=TextValue::i18n("common.target-class")>
            <div class="md-scal-chips">
              <ChipGroup
                value=bank_value
                on_change=on_bank
                aria_label=Signal::derive(move || t("common.target-class"))
                class="gap-1.5"
              >
                {Bank::ALL
                  .into_iter()
                  .map(|b| {
                    view! {
                      <Chip value=b.as_str().to_owned()>
                        {move || tf("learning.class", &[&b.to_string()])}
                      </Chip>
                    }
                  })
                  .collect_view()}
              </ChipGroup>
            </div>
          </Field>
          <Field
            label=TextValue::i18n("settings.daily-reminder-time")
            r#for="plan-reminder"
            hint=TextValue::i18n("learning.plan-reminder-hint")
          >
            <TimePicker id="plan-reminder" value=time_value on_change=on_time />
          </Field>
        </div>
      </div>
    </ModernPanel>
  }
}
