//! 页头下方 4 项读数带：4 个核心概念 / 4 条安装要点 / 4 条操作要点 / 20 段文字。
//!
//! 数字由 `MOBILE_CONCEPTS`、`MOBILE_INSTALL`、`MOBILE_TIPS` 与 `mob_segment_count()`
//! 的集合长度派生；色序按设计板 `蓝 → 金 → 绿 → 紫`（用共享读数带的 `tones` 参数指定，
//! `<720` 2 × 2）。量词并进标签词条（与 `/microwave` 同口径），小注见 `labels.rs`。

use ham_web_core::mobile::{MOBILE_CONCEPTS, MOBILE_INSTALL, MOBILE_TIPS, mob_segment_count};
use leptos::prelude::*;

use super::READOUT_TONES;
use super::labels::{
  readout_concepts_sub, readout_install_sub, readout_strings_sub, readout_tips_sub,
};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn MobReadouts() -> impl IntoView {
  let readings = [
    BandReading::new(
      MOBILE_CONCEPTS.len(),
      TextValue::i18n("knowledge.trx-readout-concepts"),
      Signal::derive(readout_concepts_sub),
    ),
    BandReading::new(
      MOBILE_INSTALL.len(),
      TextValue::i18n("knowledge.mob-readout-install"),
      Signal::derive(readout_install_sub),
    ),
    BandReading::new(
      MOBILE_TIPS.len(),
      TextValue::i18n("knowledge.mw-readout-tips"),
      Signal::derive(readout_tips_sub),
    ),
    BandReading::new(
      mob_segment_count(),
      TextValue::i18n("knowledge.bn-readout-segments"),
      Signal::derive(readout_strings_sub),
    ),
  ];
  view! {
    <ModernReadoutBand
      layout=ReadoutLayout::Inline
      tones=Some(READOUT_TONES)
      readings=readings
    />
  }
}
