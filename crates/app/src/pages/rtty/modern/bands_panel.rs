//! 波段梯面板：5 行常用频率（波段徽标 + 频率 + 用途 + 中国标注）+ 脚注。

use ham_web_core::rtty::RTTY_FREQS;
use leptos::prelude::*;

use super::band_row::BandRow;
use super::bands_meta_text;
use super::panel_foot::PanelFoot;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn BandsPanel() -> impl IntoView {
  let rows = (0..RTTY_FREQS.len())
    .map(|index| view! { <BandRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-rt-bands"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.rt-bands-panel")
      meta=TextValue::from(Signal::derive(bands_meta_text))
    >
      <div class="md-rt-band-list">{rows}</div>
      <PanelFoot>{move || t("knowledge.rt-bands-foot")}</PanelFoot>
    </ModernPanel>
  }
}
