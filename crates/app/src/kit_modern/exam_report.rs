//! 现代风考试结算：设计板 `结算 / QSO REPORT` 的整页结果态。
//!
//! 左「得分 + 用时 + S 表合格线对照 + 动作」，右「分类正确率 / 薄弱项」。与成绩弹层
//! （`ModernExamResult`）分工：弹层负责交卷当下的一句结论与分享卡，这里负责可以反复看的
//! 整页读数。两者读同一组入参（得分 / 合格线 / 分类变化），不再各自算一遍。

use ham_web_core::ExamScore;
use ham_web_core::rig_panel::exam_s_units;
use ham_web_core::text::format_ms;
use ham_web_core::text::format_ordinal;
use ham_web_core::weak_exam::{CategoryDelta, category_rates, weakest};
use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::components::exam::qsl_reading_line;
use crate::i18n::{t, tf, tp};
use crate::ui::{Badge, BadgeTone, Button, ButtonLink, Size, Variant};

use super::{MIcon, MeterRow, ModernIcon, ModernMeterRows, SMeter};

/// 薄弱项最多列几类（设计板是三行）。
const WEAK_LIMIT: usize = 3;

#[component]
pub fn ModernExamReport(
  #[prop(into)] score: Signal<ExamScore>,
  #[prop(into)] pass_line: Signal<usize>,
  #[prop(into)] deltas: Signal<Vec<CategoryDelta>>,
  #[prop(into)] elapsed_ms: Signal<i64>,
  #[prop(into)] wrong_count: Signal<usize>,
  #[prop(into)] weak: Signal<bool>,
  #[prop(into)] retry_href: Signal<String>,
  on_back: Callback<()>,
  on_share: Callback<()>,
) -> impl IntoView {
  // 分类正确率与薄弱项的取舍规则在 core（`weak_exam::category_rates` / `weakest`，有单测），
  // 这里只把结果翻成界面行。
  let category_rows = Memo::new(move |_| {
    deltas.with(|d| {
      category_rates(d)
        .into_iter()
        .map(|r| MeterRow {
          key: r.key.to_owned(),
          name: crate::data::core_text_tracked(r.name),
          percent: r.percent,
          low: r.low,
        })
        .collect::<Vec<_>>()
    })
  });
  let weak_rows = Memo::new(move |_| {
    deltas.with(|d| {
      weakest(d, WEAK_LIMIT)
        .into_iter()
        .map(|w| (crate::data::core_text_tracked(w.name), w.wrong))
        .collect::<Vec<_>>()
    })
  });
  // 表盘读数与结论句同一个口径：合格线 = S9（`exam_s_units`），与成绩弹层、QSL 成绩图一致。
  let units = Signal::derive(move || {
    let s = score.get();
    exam_s_units(s.correct, s.total, pass_line.get())
  });

  let counter = move || {
    let count = weak_rows.with(Vec::len);
    tf("exam.weak-meta", &[&count.to_string()])
  };

  view! {
    <div class="md-exam-cols md-exam-cols-report">
      // 左：结算读数。设计板这块没有标题栏，label 写在面板正文第一行。
      <div class="md-panel p-3.5 md-exam-report-score">
        <span class="md-label">{move || t("exam.result-kicker")}</span>
        <div class="md-exam-report-total">
          <span class="md-score-value">{move || score.get().correct.to_string()}</span>
          <span class="md-mono">" / " {move || score.get().total.to_string()}</span>
        </div>
        <span class="md-exam-report-note">{move || t("exam.result-note")}</span>
        <div class="md-exam-report-tags">
          {move || {
            let passed = score.get().is_passed(pass_line.get());
            view! {
              <Badge tone=if passed { BadgeTone::Green } else { BadgeTone::Accent }>
                {if passed { t("exam.passed") } else { t("exam.not-passed") }}
              </Badge>
            }
          }}
          <Badge>{move || tf("exam.elapsed", &[&format_ms(elapsed_ms.get())])}</Badge>
          {move || weak.get().then(|| view! { <Badge>{move || t("exam.weak-area-exam")}</Badge> })}
        </div>

        <div class="md-exam-report-meter">
          <span class="md-label">{move || t("learning.rig-meter")}</span>
          <SMeter
            units=units
            label=Signal::derive(move || t("learning.session-accuracy-label"))
            pass_label=Signal::derive(move || t("home.readiness-kicker"))
          />
          <span class="md-exam-report-note">
            {move || qsl_reading_line(score.get(), pass_line.get(), units.get())}
          </span>
        </div>

        <div class="md-exam-report-actions">
          <ButtonLink
            variant=Variant::Default
            size=Size::Compact
            href="/exam-review"
          >
            {move || t("exam.review-question-by-question")}
          </ButtonLink>
          <Button
            variant=Variant::Secondary
            size=Size::Compact
            on_click=Callback::new(move |_| on_back.run(()))
          >
            {move || t("exam.back-to-window")}
          </Button>
          {move || {
            (wrong_count.get() > 0)
              .then(|| {
                view! {
                  <ButtonLink
                    variant=Variant::Outline
                    size=Size::Compact
                    href=retry_href
                  >
                    {tp("exam.retry-mistakes", wrong_count.get(), &[&wrong_count.get().to_string()])}
                  </ButtonLink>
                }
              })
          }}
          <Button
            variant=Variant::Ghost
            size=Size::Compact
            on_click=Callback::new(move |_| on_share.run(()))
          >
            <ModernIcon kind=MIcon::Send />
            {move || t("exam.share-score")}
          </Button>
        </div>
      </div>

      <div class="md-exam-side">
        <SectionCard
          title=Signal::derive(move || t("exam.accuracy-by-category"))
          meta=ViewFn::from(move || view! { {move || t("exam.unit-percent")} })
        >
          <div class="p-3.5">
            <ModernMeterRows rows=Signal::derive(move || category_rows.get()) />
          </div>
        </SectionCard>

        <SectionCard
          title=Signal::derive(move || t("exam.weak-items"))
          meta=ViewFn::from(move || view! { {counter} })
        >
          <div class="p-3.5 space-y-3">
            {move || {
              let rows = weak_rows.get();
              if rows.is_empty() {
                return view! { <p class="md-exam-report-note">{move || t("exam.no-weak-items")}</p> }
                  .into_any();
              }
              view! {
                <div>
                  {rows
                    .into_iter()
                    .enumerate()
                    .map(|(i, (name, count))| {
                      view! {
                        <div class="md-exam-weak-row">
                          <span class="md-exam-weak-code">{format_ordinal(i)}</span>
                          <span class="md-exam-weak-name">{name}</span>
                          <span class="md-exam-weak-count">
                            {tf("exam.weak-count", &[&count.to_string()])}
                          </span>
                        </div>
                      }
                    })
                    .collect_view()}
                </div>
                <ButtonLink
                  variant=Variant::Outline
                  size=Size::Compact
                  href="/mistakes"
                >
                  {move || t("exam.start-adaptive-review")}
                </ButtonLink>
              }
                .into_any()
            }}
          </div>
        </SectionCard>
      </div>
    </div>
  }
}
