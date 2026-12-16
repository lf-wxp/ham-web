//! 未来 14 天排班的一行：日期 / 状态 / 待复习（数字 + 压力条）。
//!
//! 行只读、不可点、不设 tabindex；待复习条是装饰（`aria-hidden`），
//! 数字与文字才是读数。四种状态可叠加：今天、考试日、模拟考窗口、考后。

use ham_web_core::study_plan::weekday_index;
use leptos::prelude::*;

use crate::i18n::{t, tp, tp_around};
use crate::kit_modern::{MIcon, ModernIcon};
use crate::ui::intl::date_iso;

use super::weekday_key;

#[component]
pub(super) fn RosterRow(
  day: String,
  day_n: i64,
  is_today: bool,
  is_exam: bool,
  is_over: bool,
  is_mock: bool,
  checked: bool,
  due: usize,
  peak: usize,
  days_left: Option<i64>,
) -> impl IntoView {
  let wd_key = weekday_key(weekday_index(day_n));
  let pct = if due > 0 && peak > 0 {
    ((due as f64 / peak as f64) * 100.0)
      .round()
      .clamp(0.0, 100.0) as u32
  } else {
    0
  };

  view! {
    <li
      class="md-scal-row"
      data-today=is_today.then_some("1")
      data-exam=is_exam.then_some("1")
      data-passed=is_over.then_some("1")
      data-mock=is_mock.then_some("1")
      data-zero=(due == 0).then_some("1")
    >
      <span class="md-scal-date">
        <span class="md-mono">{move || date_iso(&day)}</span>
        <span class="md-scal-wd">
          {move || if is_today { t("exam.today") } else { t(wd_key) }}
        </span>
      </span>
      <span class="md-scal-state">
        {if is_exam {
          view! { <span class="md-scal-exam">{move || t("learning.exam-day")}</span> }.into_any()
        } else if is_over {
          view! { <span class="md-scal-passed">{move || t("learning.passed")}</span> }.into_any()
        } else {
          view! {
            <>
              {days_left
                .map(|d| {
                  view! {
                    <span class="md-scal-left">
                      {move || tp("learning.days-to-exam", d, &[&d.to_string()])}
                    </span>
                  }
                })}
              {checked
                .then(|| {
                  view! {
                    <span class="md-scal-checked">
                      <ModernIcon kind=MIcon::Check class="md-scal-check-ico" />
                      {move || t("learning.checked-in")}
                    </span>
                  }
                })}
              {is_mock
                .then(|| {
                  view! {
                    <span class="md-scal-mock">{move || t("learning.mock-exam-suggested")}</span>
                  }
                })}
            </>
          }
          .into_any()
        }}
      </span>
      <div class="md-scal-due" data-zero=(due == 0).then_some("1")>
        {move || {
          if due > 0 {
            let (before, after) = tp_around("learning.questions", due);
            view! {
              <span class="md-scal-due-line">
                {before}<b class="md-mono">{due}</b>{after}<span class="md-scal-due-label">{t("learning.due-for-review")}</span>
              </span>
            }
            .into_any()
          } else {
            view! {
              <span class="md-scal-due-line">
                <b class="md-mono">"—"</b>
              </span>
            }
            .into_any()
          }
        }}
        <span class="md-scal-bar" aria-hidden="true">
          <i style=format!("width: {pct}%")></i>
        </span>
      </div>
    </li>
  }
}
