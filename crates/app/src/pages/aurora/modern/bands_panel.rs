//! 02 常用波段：VHF → UHF 轴 + 四行波段台（源顺序 6m → 2m → 70cm → 1.25m）。
//!
//! 轴注说明顺序不是频率线性轴；面板口径 `4 个波段 · 50 → 432 MHz` 由
//! `AURORA_BANDS` 长度与频率跨度派生。角色旗标只用于扫读，不构成推荐排序。

use ham_web_core::aurora::AURORA_BANDS;
use leptos::prelude::*;

use super::band_row::AuBandRow;
use super::bands_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AuBandsPanel() -> impl IntoView {
  let rows = (0..AURORA_BANDS.len())
    .map(|index| view! { <AuBandRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-au-bands"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-au-bands-title"
      aria_labelledby="md-au-bands-title"
      title=TextValue::i18n("knowledge.au-bands-title")
      meta=TextValue::from(Signal::derive(bands_meta_text))
    >
      <div class="md-au-band-axis" aria-hidden="true">
        <span class="md-mono">"VHF"</span>
        <span>{move || t("knowledge.au-bands-axis")}</span>
        <span class="md-mono">"UHF"</span>
      </div>
      <ol class="md-au-band-list">{rows}</ol>
      <ModernPanelFoot class="md-au-panel-foot">
        {move || t("knowledge.au-bands-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
