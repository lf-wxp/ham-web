//! 题库覆盖率：最新版题库中做过的题 / 总题数。

use leptos::prelude::*;

use super::model::Coverage;
use crate::components::common::{ErrorState, SectionCard};
use crate::i18n::{t, tf};
use crate::kit_modern::ModernPanelBody;
use crate::ui::{ButtonLink, Progress, Size, Variant};

/// 题库覆盖率面板。题库各自并行加载：先到的先显示，失败的给提示和重试，不会一直停在「加载中」。
#[component]
pub(super) fn CoveragePanel(coverage: Coverage) -> impl IntoView {
  view! {
    <SectionCard
      title=Signal::derive(move || t("learning.bank-coverage"))
      meta=ViewFn::from(move || t("progress.coverage-kicker"))
    >
      <ModernPanelBody stack=true>
        {move || {
          if coverage.with(|s| s.is_loading()) {
            return view! {
              <p class="md-muted md-sm">{move || t("progress.coverage-loading")}</p>
            }
              .into_any();
          }
          let rows = coverage.with(|s| s.rows.clone());
          let failed = coverage.with(|s| s.has_failed());
          let rows_view = rows
            .into_iter()
            .map(|(bank, covered, total)| {
              let pct = (covered as f64 / total.max(1) as f64 * 100.0).round() as i64;
              let left = total.saturating_sub(covered);
              view! {
                <div class="flex flex-col gap-1.5">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="md-label">
                      {move || tf("learning.class", &[&bank.to_string()])}
                    </span>
                    <span class="md-mono md-sm">{format!("{covered} / {total} · {pct}%")}</span>
                  </div>
                  <Progress
                    value=pct
                    label=Signal::derive(move || t("learning.bank-coverage"))
                  />
                  {(left > 0)
                    .then(|| {
                      view! {
                        <ButtonLink
                          href=format!("/practice?bank={bank}&unseen=1")
                          variant=Variant::Ghost
                          size=Size::Sm
                          class="self-start"
                        >
                          {move || tf("learning.practice-the-unseen", &[&left.to_string()])}
                        </ButtonLink>
                      }
                    })}
                </div>
              }
            })
            .collect_view();
          let failed_view = failed
            .then(|| {
              view! {
                <ErrorState
                  title=Signal::derive(move || t("progress.coverage-failed"))
                  on_retry=Callback::new(move |()| coverage.reload())
                />
              }
            });
          view! {
            {rows_view}
            {failed_view}
          }
            .into_any()
        }}
        <p class="md-muted md-sm">{move || t("learning.counts-questions-done-in")}</p>
      </ModernPanelBody>
    </SectionCard>
  }
}
