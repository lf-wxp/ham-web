//! 页头下方 4 项读数带：2 项 S 参数 / 4 件校准件 / 5 步测量流程 / 5 类测量对象。
//!
//! 数字取 core 元数据与源表派生的条数；小注把每组的短词跟界面语言连接。色序按设计板
//! `蓝 → 金 → 绿 → 紫`，用共享读数带的 `tones` 参数指定。`Inline` 版式不渲染 `BandReading`
//! 的独立单位槽，量与标签合并成 `项 S 参数` / `件校准件` / `步测量流程` / `类测量对象`，
//! 与同族 `antenna-analyzer` 的 `类工具` 写法一致（`<1024` 2 × 2、`<480` 22px 数字与 8px
//! 内距走共享规则）。

use ham_web_core::vna::{VNA_SOLT, VNA_STEPS, VNA_USES, vna_param_count};
use leptos::prelude::*;

use super::READOUT_TONES;
use super::labels::{
  readout_params_sub, readout_standards_sub, readout_steps_sub, readout_uses_sub,
};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn VnaReadouts() -> impl IntoView {
  let readings = [
    BandReading::new(
      vna_param_count(),
      TextValue::i18n("knowledge.vna-readout-params"),
      Signal::derive(readout_params_sub),
    ),
    BandReading::new(
      VNA_SOLT.len(),
      TextValue::i18n("knowledge.vna-readout-standards"),
      Signal::derive(readout_standards_sub),
    ),
    BandReading::new(
      VNA_STEPS.len(),
      TextValue::i18n("knowledge.vna-readout-steps"),
      Signal::derive(readout_steps_sub),
    ),
    BandReading::new(
      VNA_USES.len(),
      TextValue::i18n("knowledge.vna-readout-uses"),
      Signal::derive(readout_uses_sub),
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
