//! 页头下方 4 项读数带：3 类工具 / 4 条概念 / 4 条应用 / 4 条要点。
//!
//! 数字取四张 core 表的长度；小注把每张表的短词按源顺序用 ` / ` 连接，跟界面语言切换。
//! 色序按设计板 `蓝 → 行动橙 → 绿 → 金`，用共享读数带的 `tones` 参数指定。
//! `Inline` 版式不渲染 `BandReading` 的独立单位槽（设计板每格是「数字 + 单位 + 标签」），
//! 量与标签合并成 `类工具` / `条概念` / `条应用` / `条要点`，与同族 `connectors` 的
//! `种接头` 写法一致（`<1024` 2 × 2、`<480` 22px 数字与 8px 内距走共享规则）。

use ham_web_core::antenna_analyzer::{
  ANALYZER_TIPS, ANALYZER_TOOLS, ANALYZER_USES, SMITH_CONCEPTS,
};
use leptos::prelude::*;

use super::READOUT_TONES;
use super::labels::{readout_concepts_sub, readout_tips_sub, readout_tools_sub, readout_uses_sub};
use crate::kit_modern::instrument_parts::{BandReading, ModernReadoutBand, ReadoutLayout};
use crate::ui::TextValue;

#[component]
pub(super) fn AnzReadouts() -> impl IntoView {
  let readings = [
    BandReading::new(
      ANALYZER_TOOLS.len(),
      TextValue::i18n("knowledge.anz-readout-tools"),
      Signal::derive(readout_tools_sub),
    ),
    BandReading::new(
      SMITH_CONCEPTS.len(),
      TextValue::i18n("knowledge.fl-readout-concepts"),
      Signal::derive(readout_concepts_sub),
    ),
    BandReading::new(
      ANALYZER_USES.len(),
      TextValue::i18n("knowledge.anz-readout-uses"),
      Signal::derive(readout_uses_sub),
    ),
    BandReading::new(
      ANALYZER_TIPS.len(),
      TextValue::i18n("knowledge.bn-readout-tips"),
      Signal::derive(readout_tips_sub),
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
