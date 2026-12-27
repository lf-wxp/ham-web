//! 03 工艺台面板：A · 选型六问（2 × 3 卡）+ B · 安装五步（纵向工序单）+ 脚注。

use ham_web_core::connectors::{INSTALL_TIPS, SELECTION_TIPS};
use leptos::prelude::*;

use super::install_step::CnInstallStep;
use super::select_card::CnSelectCard;
use super::{install_subcount_text, select_subcount_text, work_meta_text};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn CnWorkPanel() -> impl IntoView {
  let cards = (0..SELECTION_TIPS.len())
    .map(|index| view! { <CnSelectCard index=index /> })
    .collect_view();
  let steps = (0..INSTALL_TIPS.len())
    .map(|index| view! { <CnInstallStep index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-cn-work"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-cn-work-title"
      aria_labelledby="md-cn-work-title"
      id="md-cn-work"
      title=TextValue::i18n("knowledge.cn-work-title")
      meta=TextValue::from(Signal::derive(work_meta_text))
    >
      <div class="md-cn-subhead">
        <span class="md-mono">{move || t("knowledge.cn-subhead-select")}</span>
        <span class="md-mono">{move || select_subcount_text()}</span>
      </div>
      <div class="md-cn-select-grid">{cards}</div>
      <div class="md-cn-subhead">
        <span class="md-mono">{move || t("knowledge.cn-subhead-install")}</span>
        <span class="md-mono">{move || install_subcount_text()}</span>
      </div>
      <ol class="md-cn-install">{steps}</ol>
      <ModernPanelFoot>{move || t("knowledge.cn-work-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
