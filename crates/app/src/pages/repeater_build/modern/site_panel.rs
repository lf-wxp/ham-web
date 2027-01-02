//! 01 台站剖面与五要素面板：导语 + 台站剖面 + B1–B5 五行 + 脚注。
//!
//! 面板走 `ModernPanel` 默认正文内距（四向 14px，不写 `flush`）；页面只给块间上 / 下间距。
//! 五项顺序同 `REPEATER_BUILD`，五行各自由 core 元数据派生。

use ham_web_core::repeater_build::REPEATER_BUILD_META;
use leptos::prelude::*;

use super::build_row::BuildRow;
use super::figure::StationFigure;
use super::labels::site_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn SitePanel() -> impl IntoView {
  let rows = (0..REPEATER_BUILD_META.len())
    .map(|index| view! { <BuildRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-rpb-site"
      title_tag=PanelTitleTag::H2
      title_id="md-rpb-site-title"
      aria_labelledby="md-rpb-site-title"
      id="md-rpb-site"
      title=TextValue::i18n("knowledge.rpb-site-title")
      meta=TextValue::from(Signal::derive(site_meta_text))
    >
      <p class="md-rpb-intro">{move || t("knowledge.rpb-site-intro")}</p>
      <div class="md-rpb-site-body">
        <StationFigure />
        <div
          class="md-rpb-rows"
          role="list"
          aria-label=move || t("knowledge.rpb-site-rows-aria")
        >
          {rows}
        </div>
      </div>
      <ModernPanelFoot>{move || t("knowledge.rpb-site-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
