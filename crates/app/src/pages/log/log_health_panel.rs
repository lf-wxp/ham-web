//! 日志体检面板：把体检结果摊在日志页上，并提供「不会错」的那几个自动修正。
//!
//! 判定逻辑全在 `ham_web_core::log_health`（可脱离浏览器单测），这里只做三件事：
//! 把「现在几点、本机时区」喂进去、画出结果、把修正按钮接到日志 store 上；
//! 种类文案与修正行为两套皮肤共用，见 [`super::log_health_shared`]。
//!
//! 「一键批量修正」只做三件事：按频率回填波段、把误填的本地时改成 UTC、合并重复通联。
//! 缺网格这类**不给自动修** —— 拿实体中心猜一个网格写进日志等于掺假（统计面板的估算
//! 提示里也一直强调那是估算），所以面板只把它指出来。

use ham_web_core::log_health::{Issue, IssueKind};
use leptos::prelude::*;

use crate::i18n::{t, tf};
use crate::ui::{Button, Size, Variant, card_title_class};

use super::log_health_shared::{MAX_ROWS, issue_line, kind_title, use_health_fixes};
use super::use_log_store;

#[component]
pub(super) fn LogHealthPanel() -> impl IntoView {
  let store = use_log_store();
  // 「话务落在不允许话务的子段」那条明细后半段是知识库正文（IARU 模式子段文案），
  // 因此这里也要确保译文在拉 —— 日志页其余部分都是词典文案，不带这个依赖。
  crate::data::use_knowledge_i18n();

  // 体检结果是 store 上的会话级缓存（`LogDerived`）：整本日志逐条查一遍，重度用户在手机上是一个
  // 几十毫秒的整块任务，日志没变就不必每进一次页面再查。「现在几点」取算的那一刻；
  // 报告里有「时间在未来」的条目时，缓存过期了会先重算一次（见 `LogDerived::health_report`）。
  let report = store.derived.health_report();

  let (fix_kind, fix_all) = use_health_fixes(store, report);

  view! {
    <section class=crate::kit::card_class()>
      <div class="flex flex-wrap items-center gap-2 border-b px-4 py-3">
        <h2 class=card_title_class("mr-auto")>{move || t("log.health-title")}</h2>
        {move || {
          let r = report.get();
          (!r.is_clean())
            .then(|| {
              view! {
                <span class="text-xs text-muted-foreground">
                  {tf(
                    "log.health-summary",
                    &[&r.issues.len().to_string(), &r.fixable_count().to_string()],
                  )}
                </span>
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
              }
            })
        }}
      </div>
      <div class="space-y-3 p-4">
        {move || {
          // 订阅知识库译文的加载状态：明细里可能带 IARU 子段文案，译文到达后要重算
          // 这一列，否则体检先算出来、译文后到，页面就一直停在中文。
          crate::data::track_knowledge();
          let r = report.get();
          if r.is_clean() {
            return view! {
              <p class="text-xs text-muted-foreground">{move || t("log.health-ok")}</p>
            }
              .into_any();
          }
          IssueKind::ALL
            .into_iter()
            .filter(|kind| r.count(*kind) > 0)
            .map(|kind| {
              let issues: Vec<Issue> = r.issues.iter().filter(|i| i.kind == kind).cloned().collect();
              let fixable = r.fixable_of(kind);
              let shown: Vec<String> = issues.iter().take(MAX_ROWS).map(issue_line).collect();
              let rest = issues.len().saturating_sub(shown.len());
              view! {
                <div class="space-y-1">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-xs">{kind_title(kind, issues.len())}</span>
                    {(fixable > 0)
                      .then(|| {
                        view! {
                          <Button
                            variant=Variant::Ghost
                            size=Size::Sm
                            on_click=Callback::new(move |_| fix_kind.run(kind))
                          >
                            {tf("log.health-fix-kind", &[&fixable.to_string()])}
                          </Button>
                        }
                      })}
                  </div>
                  <ul class="space-y-0.5 text-xs text-muted-foreground">
                    {shown
                      .into_iter()
                      .map(|line| view! { <li>{line}</li> })
                      .collect_view()}
                  </ul>
                  {(rest > 0)
                    .then(|| {
                      view! {
                        <p class="text-xs text-muted-foreground">
                          {tf("log.health-more", &[&rest.to_string()])}
                        </p>
                      }
                    })}
                </div>
              }
            })
            .collect_view()
            .into_any()
        }}
      </div>
    </section>
  }
}
