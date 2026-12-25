//! 最近模拟考：最近 5 次常规卷，日期 / 得分 / 正确率 / 合格判定。
//!
//! 行不可点、不挂 hover；薄弱项组卷不计入的口径写在面板脚注里。
//! 无记录时给紧凑空态，不画空表头。

use ham_web_core::exam_history::ExamRecord;
use leptos::prelude::*;

use crate::components::common::EmptyState;
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernPanel, ModernPanelFoot, PanelFootStyle};
use crate::ui::intl::decimal;
use crate::ui::{Badge, BadgeTone, TextValue};
use crate::util::local_day;

/// 最近模拟考面板。
#[component]
pub(super) fn WeeklyExams(exams: Vec<ExamRecord>) -> impl IntoView {
  let has_exams = !exams.is_empty();
  let rows = move || {
    exams
      .iter()
      .map(|record| {
        let day = local_day(record.timestamp as f64);
        let date = day.get(5..).unwrap_or(&day).to_owned();
        let score = format!("{} / {}", record.correct, record.total);
        let rate = format!("{}%", decimal(record.percent(), 0));
        let passed = record.is_pass();
        let bank = record.bank.clone();
        view! {
          <div class="md-weekly-exam">
            <span class="md-mono md-weekly-exam-bank">{bank}</span>
            <span class="md-mono md-weekly-exam-date">{date}</span>
            <span class="md-mono md-weekly-exam-score">{score}</span>
            <span class="md-mono md-weekly-exam-rate">{rate}</span>
            <Badge tone=if passed { BadgeTone::Green } else { BadgeTone::Danger }>
              {move || {
                if passed { t("exam.passed") } else { t("exam.not-passed") }
              }}
            </Badge>
          </div>
        }
      })
      .collect_view()
  };
  view! {
    <ModernPanel
      title=TextValue::i18n("learning.recent-mock-exams")
      meta=TextValue::i18n("learning.weekly-exams-meta")
      flush=true
    >
      {if has_exams {
        view! { <div class="md-weekly-exams">{rows}</div> }.into_any()
      } else {
        view! {
          <EmptyState
            plain=true
            kicker=TextValue::i18n("learning.weekly-empty-exams")
            modern_icon=MIcon::Clipboard
            title=Signal::derive(move || t("learning.weekly-exams-empty"))
            description=TextValue::from(Signal::derive(move || {
                t("learning.weekly-exams-empty-note")
            }))
          />
        }
          .into_any()
      }}
      <ModernPanelFoot style=PanelFootStyle::Divided>{move || t("learning.weekly-exams-note")}</ModernPanelFoot>
    </ModernPanel>
  }
}
