//! QSL 状态面板（设计板「QSL 状态 / QSL」）：待回卡 / 已寄出 / 已确认三行读数、
//! 最近一张 QSL 卡预览与两个动作。
//!
//! 读数走 `qsl_status::tally`，预览取**当前口径下最近一条寄出或确认过的通联**；
//! 一条都没有时不画一张空卡，而是提示先标记。

use ham_web_core::qsl_status::{QslConfirm, QslStatus, tally};
use leptos::prelude::*;

use crate::i18n::{t, tf};
use crate::ui::{Button, ButtonLink, Size, Variant};

use super::super::{LogEntry, use_log_store};

/// 最近一条寄出 / 确认过的通联（日期 + 时间 + id 倒序）。
fn latest_qsl(entries: &[LogEntry]) -> Option<&LogEntry> {
  entries
    .iter()
    .filter(|e| QslStatus::of(e) != QslStatus::NotSent)
    .max_by(|a, b| (&a.date, &a.time, a.id).cmp(&(&b.date, &b.time, b.id)))
}

#[component]
pub(super) fn ModernQslPanel(on_sync: Callback<()>) -> impl IntoView {
  let store = use_log_store();
  let scoped = store.derived.scoped;
  let stats = Memo::new(move |_| scoped.with(|entries| tally(entries)));

  // 一行读数：名称 + 等宽读数 + 一句话口径（设计板 `qslRow`）。
  let row = move |label: String, value: usize, note: String| {
    view! {
      <div class="flex items-center gap-2 border-b py-1.5 last:border-b-0">
        <span class="min-w-0 flex-1 truncate">{label}</span>
        <span class="md-mono tabular-nums">{value}</span>
        <span class="md-label shrink-0 text-end">{note}</span>
      </div>
    }
  };

  view! {
    <section class="md-panel md-panel-flush">
      <div class="md-section-title">
        <h2 class="min-w-0">{move || t("log.qsl-panel-title")}</h2>
        <span class="md-card-meta md-label">{move || t("log.qsl-panel-meta")}</span>
      </div>
      <div class="flex flex-col gap-3 p-3.5">
        <div class="flex flex-col">
          {move || {
            let s = stats.get();
            view! {
              {row(t("log.qsl-pending"), s.sent, t("log.sent-unconfirmed"))}
              {row(t("log.sent"), s.card_sent, t("log.qsl-sent-note"))}
              {row(t("log.confirmed"), s.confirmed(), t("log.qsl-confirmed-note"))}
            }
          }}
        </div>

        {move || match scoped.with(|entries| latest_qsl(entries).cloned()) {
          Some(e) => {
            let paper = QslStatus::of(&e) == QslStatus::Confirmed(QslConfirm::Paper);
            let freq = if e.freq.is_empty() {
              "—".to_owned()
            } else {
              format!("{} MHz", e.freq)
            };
            let detail = format!("{} · {}", freq, e.mode);
            // 两项都可能为空：只拼有值的，避免露出一个孤立的「 · 」。
            let exchange = [e.rst_sent.as_str(), e.gridsquare.as_str()]
              .into_iter()
              .filter(|s| !s.is_empty())
              .collect::<Vec<_>>()
              .join(" · ");
            view! {
              <div class="md-qsl-card" data-earned=paper.to_string()>
                <div class="flex items-center justify-between gap-2">
                  <span class="md-qsl-call">
                    {tf("log.qsl-card-to", &[&e.callsign])}
                  </span>
                  <span class="md-label tabular-nums">{e.date.clone()}</span>
                </div>
                <div class="md-qsl-mark" aria-hidden="true"></div>
                <div class="flex items-center justify-between gap-2">
                  <span class="md-label">{detail}</span>
                  <span class="md-label">{exchange}</span>
                </div>
              </div>
            }
            .into_any()
          }
          None => view! {
            <p class="md-muted md-sm">{move || t("log.qsl-no-card")}</p>
          }
          .into_any(),
        }}

        <div class="flex flex-wrap items-center gap-2">
          <Button
            variant=Variant::Outline
            size=Size::Sm
            on_click=Callback::new(move |_| on_sync.run(()))
          >
            {move || t("log.sync-qsl")}
          </Button>
          <ButtonLink href="/qsl-labels" variant=Variant::Secondary size=Size::Sm>
            {move || t("log.print-qsl-labels")}
          </ButtonLink>
        </div>

        <p class="md-muted md-sm">{move || t("log.qsl-report-note")}</p>
      </div>
    </section>
  }
}
