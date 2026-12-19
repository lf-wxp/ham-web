//! 调制链面板：基带 / 载波两路输入 → 调制 → 包络 / 边带两路输出 + 尺度卡。
//!
//! 桌面 5 列网格（输入 / 箭头 / 调制 / 箭头 / 输出）与整行尺度卡；窄屏改为
//! 2 列矩阵并隐藏箭头，顺序由阅读方向承担。卡片术语与说明逐字照录 core，
//! 箭头与角色只是呈现派生（箭头 `aria-hidden`）。

use leptos::prelude::*;

use super::chain_meta_text;
use super::chain_node::ChainNode;
use super::depth_card::DepthCard;
use super::panel_foot::PanelFoot;
use super::{CONCEPT_BASEBAND, CONCEPT_CARRIER, CONCEPT_ENVELOPE, CONCEPT_MOD, CONCEPT_SIDEBAND};
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon, ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ChainPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(chain_meta_text));
  let arrow_class = Signal::stored("md-mdt-arrow-ico".to_owned());

  view! {
    <ModernPanel
      class="md-mdt-chain"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.mdt-chain-panel")
      meta=meta
    >
      <div class="md-mdt-chain-grid">
        <ChainNode index=CONCEPT_BASEBAND />
        <ChainNode index=CONCEPT_CARRIER />
        <span class="md-mdt-arrow" data-side="in" aria-hidden="true">
          <ModernIcon kind=MIcon::ArrowRight class=arrow_class />
        </span>
        <ChainNode index=CONCEPT_MOD />
        <DepthCard />
        <span class="md-mdt-arrow" data-side="out" aria-hidden="true">
          <ModernIcon kind=MIcon::ArrowRight class=arrow_class />
        </span>
        <ChainNode index=CONCEPT_ENVELOPE />
        <ChainNode index=CONCEPT_SIDEBAND />
      </div>
      <PanelFoot>{move || t("knowledge.mdt-chain-foot")}</PanelFoot>
    </ModernPanel>
  }
}
