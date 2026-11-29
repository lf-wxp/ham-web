//! PSKR 扇区覆盖摘要：有报告的 8 个方位扇区占比 + 全部报告的平均 SNR。
//!
//! 「覆盖率」在这里有明确口径：`sectors with count > 0 / 8`。不拿网格数或报告数冒充，
//! 也不把扇区平均 SNR 再平均一次。

use ham_web_core::spot_coverage::{self, SECTORS, Spot};
use leptos::prelude::*;

use crate::i18n::{t, tf};

#[component]
pub(super) fn SectorSummary(
  #[prop(into)] home: Signal<String>,
  #[prop(into)] spots: Signal<Vec<Spot>>,
) -> impl IntoView {
  let coverage = Memo::new(move |_| {
    let home = home.get();
    spots.with(|list| spot_coverage::aggregate(&home, list))
  });
  let mean_snr = Memo::new(move |_| {
    spots.with(|list| {
      (!list.is_empty()).then(|| list.iter().map(|s| s.snr).sum::<f64>() / list.len() as f64)
    })
  });

  view! {
    <section class=crate::kit::card_pad_class() aria-labelledby="sector-summary-heading">
      <h2 id="sector-summary-heading" class=crate::kit::card_title_class()>
        {move || t("coverage.sector-summary")}
      </h2>
      <p class="mt-1 text-xs text-muted-foreground">{move || t("coverage.sector-summary-desc")}</p>
      {move || match coverage.get() {
        None => view! {
          <p class="mt-3 text-sm text-muted-foreground">{move || t("coverage.home-missing")}</p>
        }
        .into_any(),
        Some(c) => {
          let covered = c.sectors.iter().filter(|s| s.count > 0).count();
          let pct = covered * 100 / SECTORS;
          view! {
            <div class="mt-3 grid grid-cols-3 gap-2 text-center">
              <div class=crate::kit::tile_class("p-3")>
                <div class="text-xl tabular-nums">{format!("{covered} / {SECTORS}")}</div>
                <div class="mt-0.5 text-xs text-muted-foreground">
                  {move || tf("coverage.sectors-covered", &[&pct.to_string()])}
                </div>
              </div>
              <div class=crate::kit::tile_class("p-3")>
                <div class="text-xl tabular-nums">
                  {move || mean_snr.get().map_or_else(|| "—".to_owned(), |v| format!("{v:.1} dB"))}
                </div>
                <div class="mt-0.5 text-xs text-muted-foreground">{move || t("coverage.mean-snr")}</div>
              </div>
              <div class=crate::kit::tile_class("p-3")>
                <div class="text-xl tabular-nums">{c.total}</div>
                <div class="mt-0.5 text-xs text-muted-foreground">{move || t("coverage.reports")}</div>
              </div>
            </div>
          }
          .into_any()
        }
      }}
    </section>
  }
}
