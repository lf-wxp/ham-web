//! 分布面板（设计板「分布 / DISTRIBUTION」）：按模式 / 按波段的条数与占比条。
//!
//! 数据来自 `log_stats::overview`（与概览同一口径）。「占比」是该行占**本表合计**的比例
//! （条宽与右侧百分数同源），不是相对最大值的比例：两种模式各 10 条时各占 50%，不是各 100%。
//! 条是**读数**不是控件，数值由同行的等宽列承担，条本身对读屏隐藏。

use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanelBody, ModernTableBlock};
use crate::ui::{BarMeter, TableCell, TableEmpty, TableRow, TextValue};

use super::super::use_log_store;

/// 每行附上占本表合计的百分比（合计为 0 时全部是 0，不会除零）。
fn with_share(rows: Vec<(String, usize)>) -> Vec<(String, usize, f64)> {
  let sum: usize = rows.iter().map(|(_, n)| *n).sum();
  rows
    .into_iter()
    .map(|(name, n)| {
      let pct = if sum == 0 {
        0.0
      } else {
        n as f64 / sum as f64 * 100.0
      };
      (name, n, pct)
    })
    .collect()
}

#[component]
pub(super) fn ModernDistributionPanel() -> impl IntoView {
  let store = use_log_store();
  let summary = store.derived.overview;

  view! {
    <SectionCard
      title=TextValue::i18n("log.distribution-panel")
      meta=ViewFn::from(|| t("log.distribution-meta"))
    >
      <ModernPanelBody class="grid gap-3.5 sm:grid-cols-2">
        {move || {
          let (modes, bands) = summary.with(|s| (s.modes.clone(), s.bands.clone()));
          let (modes, bands) = (with_share(modes), with_share(bands));
          let mode_rows = modes
            .into_iter()
            .map(|(name, n, percent)| {
              view! {
                <TableRow>
                  <TableCell class="whitespace-nowrap">{name}</TableCell>
                  <TableCell numeric=true>{n}</TableCell>
                  <TableCell class="w-[45%]">
                    <span class="flex items-center gap-2">
                      <BarMeter
                        value=Signal::stored(percent)
                        color="var(--md-blue)"
                        class="min-w-0 flex-1"
                      />
                      <span class="md-label w-9 shrink-0 text-end tabular-nums">
                        {format!("{percent:.0}%")}
                      </span>
                    </span>
                  </TableCell>
                </TableRow>
              }
            })
            .collect_view();
          let band_rows = bands
            .into_iter()
            .map(|(name, n, percent)| {
              view! {
                <TableRow>
                  <TableCell class="whitespace-nowrap">{name}</TableCell>
                  <TableCell numeric=true>{n}</TableCell>
                  <TableCell class="w-[45%]">
                    <span class="flex items-center gap-2">
                      <BarMeter
                        value=Signal::stored(percent)
                        color="var(--md-blue)"
                        class="min-w-0 flex-1"
                      />
                      <span class="md-label w-9 shrink-0 text-end tabular-nums">
                        {format!("{percent:.0}%")}
                      </span>
                    </span>
                  </TableCell>
                </TableRow>
              }
            })
            .collect_view();
          let mode_empty = mode_rows.is_empty();
          let band_empty = band_rows.is_empty();
          view! {
            <ModernTableBlock
              label=Signal::derive(move || t("log.by-mode-panel"))
              middle=true
              inset=true
              headers=vec!["log.mode", "log.col-count", "log.col-share"]
            >
              {(mode_empty)
                .then(|| {
                  view! {
                    <TableEmpty label=Signal::derive(move || t("log.no-distribution")) cols=3 />
                  }
                })}
              {mode_rows}
            </ModernTableBlock>
            <ModernTableBlock
              label=Signal::derive(move || t("log.by-band-panel"))
              middle=true
              inset=true
              headers=vec!["radio.band", "log.col-count", "log.col-share"]
            >
              {(band_empty)
                .then(|| {
                  view! {
                    <TableEmpty label=Signal::derive(move || t("log.no-distribution")) cols=3 />
                  }
                })}
              {band_rows}
            </ModernTableBlock>
          }
        }}
      </ModernPanelBody>
    </SectionCard>
  }
}
