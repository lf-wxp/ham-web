//! 01 馈线册面板：三组 7 行馈线 + 脚注。

use ham_web_core::feedline::FeedlineGroup;
use leptos::prelude::*;

use super::line_group::FlLineGroup;
use super::lines_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn FlLinesPanel() -> impl IntoView {
  let groups = FeedlineGroup::ALL
    .iter()
    .map(|&group| view! { <FlLineGroup group=group /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-fl-lines"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-fl-lines-title"
      aria_labelledby="md-fl-lines-title"
      id="md-fl-lines"
      title=TextValue::i18n("knowledge.fl-lines-title")
      meta=TextValue::from(Signal::derive(lines_meta_text))
    >
      <div class="md-fl-groups">{groups}</div>
      <ModernPanelFoot style=PanelFootStyle::Spaced>
        {move || t("knowledge.fl-lines-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
