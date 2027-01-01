//! 02 竞赛频段面板：两张频段牌并排（`<720` 单列）+ 脚注。
//!
//! 面板用 `flush` 正文（卡片轨贯穿面板内沿）；脚注只留环形字形的读图提示。

use ham_web_core::ardf::{ARDF_BAND_META, ARDF_BANDS};
use leptos::prelude::*;

use super::band_card::BandCard;
use super::labels::band_count_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn BandsPanel() -> impl IntoView {
  view! {
    <ModernPanel
      class="md-ardf-bands"
      flush=true
      title_tag=PanelTitleTag::H2
      title_id="md-ardf-bands-title"
      aria_labelledby="md-ardf-bands-title"
      id="md-ardf-bands"
      title=TextValue::i18n("knowledge.ardf-bands-title")
      meta=TextValue::from(Signal::derive(band_count_text))
    >
      <div class="md-ardf-band-grid">
        {ARDF_BANDS
          .iter()
          .zip(ARDF_BAND_META.iter())
          .map(|(&(label, text), meta)| {
            view! { <BandCard label=label text=text meta=*meta /> }
          })
          .collect_view()}
      </div>
      <ModernPanelFoot>{move || t("knowledge.ardf-bands-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
