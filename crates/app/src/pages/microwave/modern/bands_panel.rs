//! 01 波段梯：共用 8–52 GHz 频率尺 + 3 行波段（波长 / 名称与频率 / 说明 / 摘词）。
//!
//! 三段顺序照 `MICROWAVE_BANDS` / `MW_BAND_META`；频率尺按原文范围的中心频率落位，
//! 只标先后，不按带宽画宽；3 行 × 3 字段逐字经 `kt_tracked` 走知识库词典。

use ham_web_core::microwave::MW_BAND_META;
use leptos::prelude::*;

use super::axis::MwAxis;
use super::band_row::MwBandRow;
use super::labels::{bands_intro_text, bands_meta_text};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn MwBandsPanel() -> impl IntoView {
  let rows = (0..MW_BAND_META.len())
    .map(|index| view! { <MwBandRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-mw-bands-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-mw-bands-title"
      aria_labelledby="md-mw-bands-title"
      id="md-mw-bands"
      title=TextValue::i18n("knowledge.mw-bands-title")
      meta=TextValue::from(Signal::derive(bands_meta_text))
    >
      <p class="md-mw-intro-p">{move || bands_intro_text()}</p>
      <MwAxis />
      <div class="md-mw-band-list">{rows}</div>
    </ModernPanel>
  }
}
