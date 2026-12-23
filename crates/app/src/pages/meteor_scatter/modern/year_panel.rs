//! 02 流星雨年历：12 月标尺 + 表头 + 六行台账（源顺序即月份顺序 1 → 12 月）。
//!
//! 表头保留「流星雨 / 峰值时段 / 说明」两列语义；读法键是行内附注，不新增第三列读数。

use ham_web_core::meteor_scatter::METEOR_SHOWERS;
use leptos::prelude::*;

use super::shower_row::MsShowerRow;
use super::{year_band::MsYearBand, year_caption_text, year_meta_text};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn YearPanel() -> impl IntoView {
  let rows = (0..METEOR_SHOWERS.len())
    .map(|index| view! { <MsShowerRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ms-year"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-ms-year-title"
      aria_labelledby="md-ms-year-title"
      title=TextValue::i18n("knowledge.ms-year-title")
      meta=TextValue::from(Signal::derive(year_meta_text))
    >
      <MsYearBand />
      <p class="md-ms-year-caption">{year_caption_text}</p>
      <div class="md-ms-sh-head md-mono" aria-hidden="true">
        <span>"S"</span>
        <span>{move || t("knowledge.ms-year-head")}</span>
      </div>
      <ol class="md-ms-showers">{rows}</ol>
    </ModernPanel>
  }
}
