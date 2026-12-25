//! 页头下方 4 项读数带：5 条概念 / 5 条阻抗比 / 4 条要点 / 29 段文字。

use ham_web_core::balun::{BALUN_CONCEPTS, BALUN_RATIOS, BALUN_TIPS, balun_segment_count};
use leptos::prelude::*;

use super::labels::{concepts_sub_text, ratios_sub_text, segments_sub_text};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn BnReadouts() -> impl IntoView {
  let readings = [
    BandReading::new(
      BALUN_CONCEPTS.len(),
      TextValue::i18n("knowledge.fl-readout-concepts"),
      Signal::derive(concepts_sub_text),
    ),
    BandReading::new(
      BALUN_RATIOS.len(),
      TextValue::i18n("knowledge.bn-readout-ratios"),
      Signal::derive(ratios_sub_text),
    ),
    BandReading::new(
      BALUN_TIPS.len(),
      TextValue::i18n("knowledge.bn-readout-tips"),
      TextValue::i18n("knowledge.bn-readout-tips-sub"),
    ),
    BandReading::new(
      balun_segment_count(),
      TextValue::i18n("knowledge.bn-readout-segments"),
      Signal::derive(segments_sub_text),
    ),
  ];
  view! { <ModernReadoutBand layout=ReadoutLayout::Stacked readings=readings /> }
}
