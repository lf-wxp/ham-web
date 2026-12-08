//! 日志体检面板（设计板「日志体检 / HEALTH」）：把 `log_health` 的报告摊开，
//! 提供「不会错」的那几个自动修正。
//!
//! 判定与修正逻辑全在 `ham-web-core`（可脱离浏览器单测），文案与修正行为与像素风共用
//! （`log_health_shared`），这里只画 DOM。缺网格这类**不给自动修** —— 拿实体中心猜一个
//! 网格写进日志等于掺假，面板只把它指出来。

use ham_web_core::log_health::{Issue, IssueKind};
use leptos::prelude::*;

use crate::i18n::{t, tf};
use crate::ui::{Badge, BadgeTone, Button, Size, Variant};

use super::super::log_health_shared::{MAX_ROWS, issue_line, kind_title, use_health_fixes};
use super::super::use_log_store;

#[component]
pub(super) fn ModernHealthPanel() -> impl IntoView {
  let store = use_log_store();
  // 明细后半段可能带 IARU 子段文案（知识库正文）：确保译文在拉，并订阅它的加载状态。
  crate::data::use_knowledge_i18n();
  let report = store.derived.health_report();

  let (fix_kind, fix_all) = use_health_fixes(store, report);

  view! {
    <section class="md-panel md-panel-flush">
      <div class="md-section-title">
        <h2 class="min-w-0">{move || t("log.health-panel-title")}</h2>
        {move || {
          // 体检通过时在正文里给绿色徽标，标题栏不再重复同一句话。
          let r = report.get();
          (!r.is_clean())
            .then(|| {
              view! {
                <span class="md-card-meta md-label">
                  {tf(
                    "log.health-summary",
                    &[&r.issues.len().to_string(), &r.fixable_count().to_string()],
                  )}
                </span>
              }
            })
        }}
      </div>
      <div class="flex flex-col gap-2.5 p-3.5">
        {move || {
          // 订阅知识库译文的加载状态：明细里可能带 IARU 子段文案，译文到达后要重算。
          crate::data::track_knowledge();
          let r = report.get();
          if r.is_clean() {
            return view! {
              <Badge tone=BadgeTone::Green class="self-start">{move || t("log.health-pass")}</Badge>
            }
              .into_any();
          }
          let rows = IssueKind::ALL
            .into_iter()
            .filter(|kind| r.count(*kind) > 0)
            .map(|kind| {
              let issues: Vec<Issue> =
                r.issues.iter().filter(|i| i.kind == kind).cloned().collect();
              let fixable = r.fixable_of(kind);
              let shown: Vec<String> = issues.iter().take(MAX_ROWS).map(issue_line).collect();
              let rest = issues.len().saturating_sub(shown.len());
              view! {
                <div class="flex flex-col gap-1 border-b py-2 last:border-b-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-sm">{kind_title(kind, issues.len())}</span>
                    {(fixable > 0)
                      .then(|| {
                        view! {
                          <Button
                            variant=Variant::Outline
                            size=Size::Xs
                            on_click=Callback::new(move |_| fix_kind.run(kind))
                          >
                            {tf("log.health-fix-kind", &[&fixable.to_string()])}
                          </Button>
                        }
                      })}
                  </div>
                  <ul class="flex flex-col gap-0.5">
                    {shown
                      .into_iter()
                      .map(|line| view! { <li class="md-muted md-sm">{line}</li> })
                      .collect_view()}
                  </ul>
                  {(rest > 0)
                    .then(|| {
                      view! {
                        <p class="md-muted md-sm">{tf("log.health-more", &[&rest.to_string()])}</p>
                      }
                    })}
                </div>
              }
            })
            .collect_view();
          view! {
            {rows}
            <div class="flex flex-wrap items-center justify-between gap-2">
              <p class="md-muted md-sm min-w-0">{t("log.health-note")}</p>
              <Button
                variant=Variant::Outline
                size=Size::Sm
                disabled=Signal::derive(move || report.get().fixable_count() == 0)
                on_click=fix_all
              >
                {move || {
                  tf("log.health-fix-all", &[&report.get().fixable_count().to_string()])
                }}
              </Button>
            </div>
          }
          .into_any()
        }}
      </div>
    </section>
  }
}
