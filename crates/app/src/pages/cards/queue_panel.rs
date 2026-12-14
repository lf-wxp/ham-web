//! 滤波与队列分布面板：只保留 S5 以下的开关 + 队列 S 级分布 + 两盏状态灯
//! （设计板 `review.js` 右栏第二块）。
//!
//! 设计板的中间是一块示波屏；按 `docs/design/modern/s9-console-kit-mapping.md`（`F.scope` ✕）
//! 演示画布不落地，这里改画**真实读数**：本轮队列里每张卡的 S 级分布（新卡记 S0），
//! 柱顶是张数、柱下是 0–9 格，复用 `.md-dist-bars` 的迷你柱语言。

use leptos::prelude::*;

use ham_web_core::card_review::S_LEVELS;

use crate::i18n::{t, tf, tp};
use crate::kit_modern::{DistBar, LedKind, ModernDistBars, ModernLed};
use crate::ui::Switch;

use super::DeckStats;

#[component]
pub(super) fn QueuePanel(
  /// 只保留 S5 以下（页面持有：队列按它过滤）。
  weak_only: RwSignal<bool>,
  #[prop(into)] stats: Signal<DeckStats>,
) -> impl IntoView {
  // 开关与可见标签配对用的 id：路由切换时新旧页面可能短暂并存，不能用固定 id。
  let switch_id = crate::util::unique_id("cards-weak-filter");
  let label_for = switch_id.clone();
  // 柱高按组内最多的那一档归一；全空（队列为空）时用 1 挡住除零。
  let bars = Signal::stored(
    (0..S_LEVELS)
      .map(|i| DistBar {
        value: Signal::derive(move || {
          stats.with(|s| {
            let max = s.queue_levels.iter().copied().max().unwrap_or(0).max(1);
            s.queue_levels[i] as f64 / max as f64 * 100.0
          })
        }),
        label: Some(format!("S{i}").into()),
        value_text: Some(
          Signal::derive(move || stats.with(|s| s.queue_levels[i].to_string())).into(),
        ),
      })
      .collect::<Vec<_>>(),
  );
  let strength_label = Signal::derive(move || {
    stats.with(|s| tp("exam.queue-levels", s.queue, &[&s.queue.to_string()]))
  });
  // 柱体与柱顶读数都是 `aria-hidden`，读屏只能靠这个名字：标题 + 非空的几档（`S0 10 · S5 2`），
  // 否则读屏用户只知道总张数、不知道分布。
  let chart_label = Signal::derive(move || {
    stats.with(|s| {
      let levels = s
        .queue_levels
        .iter()
        .enumerate()
        .filter(|&(_, &n)| n > 0)
        .map(|(i, n)| format!("S{i} {n}"))
        .collect::<Vec<_>>()
        .join(" · ");
      if levels.is_empty() {
        strength_label.get()
      } else {
        format!("{} — {levels}", strength_label.get())
      }
    })
  });

  view! {
    <div class="md-panel md-panel-flush">
      <div class="md-section-title">
        <h2 class="min-w-0">{move || t("exam.queue-panel")}</h2>
        <span class="md-card-meta md-label">{move || t("exam.queue-panel-kicker")}</span>
      </div>
      <div class="flex flex-col gap-3 p-3.5">
        <div class="flex flex-wrap items-center gap-2.5">
          <Switch
            id=switch_id
            checked=Signal::derive(move || weak_only.get())
            on_change=Callback::new(move |v: bool| weak_only.set(v))
          />
          <label for=label_for class="text-sm">
            {move || t("learning.only-weak-cards")}
          </label>
        </div>
        <p class="md-muted text-xs">{move || t("exam.weak-filter-note")}</p>
        <div class="flex flex-col gap-1.5">
          <span class="md-label" aria-hidden="true">{move || strength_label.get()}</span>
          <div role="img" aria-label=move || chart_label.get()>
            <ModernDistBars bars=bars />
          </div>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 border-t pt-2.5">
          <ModernLed kind=LedKind::Rx>
            {move || {
              stats
                .with(|s| tf("exam.queue-remaining", &[&s.remaining.to_string()]))
            }}
          </ModernLed>
          <ModernLed kind=LedKind::Info>
            {move || {
              stats
                .with(|s| tf("exam.new-cards-left", &[&s.new_left.to_string()]))
            }}
          </ModernLed>
        </div>
      </div>
    </div>
  }
}
