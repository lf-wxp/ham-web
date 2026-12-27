//! 页头下方 4 项读数带：9 种接头 / 7 种电缆 / 16 条工艺 / 3 条相关。
//!
//! 数字与分类小注由 core 源表长度、分组计数与相关主题登记派生；色序按设计板
//! `蓝 → 金 → 绿 → 行动橙`，用共享读数带的 `tones` 参数指定。

use ham_web_core::connectors::{CABLES, CONNECTORS, cn_tip_count};
use leptos::prelude::*;

use super::{
  readout_cables_sub, readout_connectors_sub, readout_tips_sub, related_count, related_sub_text,
};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

const TONES: [&str; 4] = ["blue", "gold", "green", "accent"];

#[component]
pub(super) fn CnReadouts() -> impl IntoView {
  let readings = [
    BandReading::new(
      CONNECTORS.len(),
      TextValue::i18n("knowledge.cn-readout-connectors"),
      Signal::derive(readout_connectors_sub),
    ),
    BandReading::new(
      CABLES.len(),
      TextValue::i18n("knowledge.cn-readout-cables"),
      Signal::derive(readout_cables_sub),
    ),
    BandReading::new(
      cn_tip_count(),
      TextValue::i18n("knowledge.cn-readout-tips"),
      Signal::derive(readout_tips_sub),
    ),
    BandReading::new(
      related_count(),
      TextValue::i18n("knowledge.fl-readout-related"),
      Signal::derive(related_sub_text),
    ),
  ];
  view! { <ModernReadoutBand layout=ReadoutLayout::Inline tones=Some(TONES) readings=readings /> }
}
