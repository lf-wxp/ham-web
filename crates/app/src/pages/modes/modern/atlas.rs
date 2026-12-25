//! 模式图谱面板：带宽轴 + 语音 / 数据两条族带（19 条模式行）+ 派生说明脚注。
//!
//! 面板头走 `ModernPanel`（`flush` 贴边）：轴 / 族带 / 行 / 脚注各自带内距。
//! 轴与每行轨道共用同一组列宽（序号沟槽 + 1fr + 读数列），刻度线上下贯通。

use ham_web_core::modes::ModeFamily;
use leptos::prelude::*;

use super::atlas_meta_text;
use super::band_axis::BandAxis;
use super::family::FamilySection;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ModeAtlas() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(atlas_meta_text));

  view! {
    <ModernPanel
      class="md-dm-atlas"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.dm-atlas-panel")
      meta=meta
    >
      <BandAxis />
      {ModeFamily::ALL
        .into_iter()
        .map(|family| view! { <FamilySection family=family /> })
        .collect_view()}
      <ModernPanelFoot>{move || t("knowledge.dm-rack-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
