//! 页头下方 4 项读数带：10 种元件 / 8 个电路单元 / 8 条公式 / 1 个识别台。
//!
//! 数字取 `ham_web_core::electronics` 的集合长度与页面模块数；小注把每组的短词跟界面
//! 语言连接。色序按设计板 `蓝 → 绿 → 金 → 行动橙`，用共享读数带的 `tones` 参数指定。
//! `Inline` 版式不渲染独立单位槽，量与标签合并成 `种元件` / `个电路单元` / `条公式` /
//! `个识别台`（`<1024` 2 × 2、`<480` 22px 数字与 8px 内距走页面规则）。

use ham_web_core::electronics::{CIRCUITS, COMPONENTS, FORMULAS};
use leptos::prelude::*;

use super::labels::{
  readout_circuits_sub, readout_formulas_sub, readout_parts_sub, readout_quiz_sub,
};
use super::{QUIZ_BENCH_COUNT, READOUT_TONES};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn ElReadouts() -> impl IntoView {
  let readings = [
    BandReading::new(
      COMPONENTS.len(),
      TextValue::i18n("knowledge.el-readout-parts"),
      Signal::derive(readout_parts_sub),
    ),
    BandReading::new(
      CIRCUITS.len(),
      TextValue::i18n("knowledge.el-readout-circuits"),
      Signal::derive(readout_circuits_sub),
    ),
    BandReading::new(
      FORMULAS.len(),
      TextValue::i18n("knowledge.el-readout-formulas"),
      Signal::derive(readout_formulas_sub),
    ),
    BandReading::new(
      QUIZ_BENCH_COUNT,
      TextValue::i18n("knowledge.el-readout-quiz"),
      Signal::derive(readout_quiz_sub),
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
