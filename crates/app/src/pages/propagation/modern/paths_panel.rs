//! 02 传播方式：2×2 四张路径卡（形态图 + 名称 + 说明 + 频段 / 距离 / 形态旗标）。
//!
//! 面板头走 `ModernPanel`（`H2`，`flush`），口径由 `paths_meta_text` 从常量派生；
//! 四张卡的名称与说明取自 `PROPAGATION_MODES`，旗标与形态取自 `MODE_META`。

use ham_web_core::propagation::PROPAGATION_MODES;
use leptos::prelude::*;

use super::path_card::PathCard;
use super::paths_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PathsPanel() -> impl IntoView {
  let cards = (0..PROPAGATION_MODES.len())
    .map(|index| view! { <PathCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pr-paths"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-pr-paths-title"
      aria_labelledby="md-pr-paths-title"
      title=TextValue::i18n("knowledge.prp-paths-title")
      meta=TextValue::from(Signal::derive(paths_meta_text))
    >
      <div class="md-pr-path-grid">{cards}</div>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.prp-paths-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
