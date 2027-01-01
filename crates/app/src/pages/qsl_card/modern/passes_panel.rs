//! 03 设计四关面板：05–08 竖轨（读 / 画 / 写 / 印 + 原句）+ 右侧读法栏。
//!
//! 面板走 `ModernPanel` 的 `flush` 正文；首屏以下，包在 `Deferred` 里首帧后挂载。
//! 面板头口径 `05–08 · 4 条建议` 由 core 编号与条数派生。

use ham_web_core::qsl_card::QSL_DESIGN_TIPS;
use leptos::prelude::*;

use super::PASSES_ID;
use super::labels::passes_meta_text;
use super::pass_row::QslcPassRow;
use super::passes_side::QslcPassesSide;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn QslcPassesPanel() -> impl IntoView {
  let rows = (0..QSL_DESIGN_TIPS.len())
    .map(|index| view! { <QslcPassRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-qslc-passes"
      id=PASSES_ID
      tabindex="-1"
      title_tag=PanelTitleTag::H2
      title_id="md-qslc-passes-title"
      aria_labelledby="md-qslc-passes-title"
      flush=true
      title=TextValue::i18n("knowledge.qslc-passes-title")
      meta=TextValue::from(Signal::derive(passes_meta_text))
    >
      <div class="md-qslc-passes-body">
        <div class="md-qslc-passes-list">{rows}</div>
        <QslcPassesSide />
      </div>
      <ModernPanelFoot>{move || t("knowledge.qslc-passes-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
