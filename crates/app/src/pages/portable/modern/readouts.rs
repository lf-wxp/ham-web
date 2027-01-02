//! 页头下方 4 项读数带：3 个项目 / 4 条要点 / 2 种编号 / 13 段文字。
//!
//! 数字由 `PORTABLE_PROGRAMS`、`PORTABLE_TIPS`、`PORTABLE_MODE_META` 与
//! `portable_segment_count()` 的集合长度派生；色序按设计板 `蓝 → 金 → 绿 → 紫`
//! （共享读数带的 `tones` 指定，`<720` 2 × 2）。

use ham_web_core::portable::{
  portable_mode_count, portable_program_count, portable_segment_count, portable_tip_count,
};
use leptos::prelude::*;

use super::READOUT_TONES;
use super::labels::{
  readout_modes_sub, readout_programs_sub, readout_strings_sub, readout_tips_sub,
};
use crate::i18n::tp_around;
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

/// 从计数词条里取下量词与名词（`{} 个项目` → `个项目`），与其它读数格同一形态。
fn unit_label(key: &'static str, count: usize) -> TextValue {
  TextValue::from(Signal::derive(move || {
    tp_around(key, count).1.trim().to_owned()
  }))
}

#[component]
pub(super) fn PortableReadouts() -> impl IntoView {
  let programs = portable_program_count();
  let tips = portable_tip_count();
  let modes = portable_mode_count();
  let readings = [
    BandReading::new(
      programs,
      unit_label("knowledge.por-count-programs", programs),
      Signal::derive(readout_programs_sub),
    ),
    BandReading::new(
      tips,
      unit_label("knowledge.cw-tip-count", tips),
      Signal::derive(readout_tips_sub),
    ),
    BandReading::new(
      modes,
      unit_label("knowledge.por-count-modes", modes),
      Signal::derive(readout_modes_sub),
    ),
    BandReading::new(
      portable_segment_count(),
      unit_label("knowledge.por-count-segments", portable_segment_count()),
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
