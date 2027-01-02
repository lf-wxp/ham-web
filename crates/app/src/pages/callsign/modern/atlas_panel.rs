//! 04 参考台账 / REFERENCE ATLAS：4 张表 26 行（结构 / 类别 / 分区 / 斜杠）+ 6 条规则。
//!
//! 桌面 7:5 双栏（结构 + 类别 / 分区 + 斜杠），窄屏单列；规则通栏；台账脚指向呼号前缀页。

use leptos::prelude::*;

use super::area_block::AreaBlock;
use super::atlas_index::AtlasIndex;
use super::labels::atlas_meta_text;
use super::rules_block::RulesBlock;
use super::slash_block::SlashBlock;
use super::station_block::StationBlock;
use super::structure_block::StructureBlock;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AtlasPanel() -> impl IntoView {
  view! {
    <ModernPanel
      class="md-cls-atlas"
      title_tag=PanelTitleTag::H2
      title_id="cls-atlas-title"
      aria_labelledby="cls-atlas-title"
      id="cls-atlas"
      title=TextValue::i18n("knowledge.cls-atlas-title")
      meta=TextValue::from(Signal::derive(atlas_meta_text))
    >
      <AtlasIndex />
      <div class="md-cls-atlas-row">
        <StructureBlock />
        <StationBlock />
      </div>
      <div class="md-cls-atlas-row">
        <AreaBlock />
        <SlashBlock />
      </div>
      <RulesBlock />
      <div class="md-cls-atlas-foot">
        <span>{move || t("radio.see-prefix-page-for")}</span>
        <a href="/prefixes" class="md-cls-link">
          {move || t("shell.callsign-prefixes")}
          <span aria-hidden="true">" →"</span>
        </a>
        <span class="md-cls-atlas-note">
          {move || t("knowledge.cls-atlas-number-note")}
        </span>
      </div>
    </ModernPanel>
  }
}
