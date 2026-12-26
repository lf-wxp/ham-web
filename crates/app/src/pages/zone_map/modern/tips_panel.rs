//! 要点面板：4 条使用要点 + 虚线框空区口径（数字由实体表派生）。

use ham_web_core::zone::ZONE_TIPS;
use leptos::prelude::*;

use super::caveat_text;
use crate::kit_modern::knowledge_parts::{ModernNumberedTips, tip_count_text};
use crate::kit_modern::{MIcon, ModernIcon, ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

pub(super) const TIPS_ID: &str = "md-zn-tips";
pub(super) const TIPS_TITLE_ID: &str = "md-zn-tips-title";

#[component]
pub(super) fn ZnTips() -> impl IntoView {
  view! {
    <ModernPanel
      class="md-zn-panel md-zn-tips"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id=TIPS_TITLE_ID
      id=TIPS_ID
      aria_labelledby=TIPS_TITLE_ID
      title=TextValue::i18n("knowledge.zn-tips-panel")
      meta=Signal::derive(|| tip_count_text(ZONE_TIPS.len()))
    >
      <ModernNumberedTips
        class="md-zn-tips-body"
        row_class="md-zn-tip-row"
        number_class="md-zn-tip-no md-mono"
        tips=ZONE_TIPS
        decorative_number=true
      />
      <div class="md-zn-caveat">
        <span class="md-zn-caveat-mark" aria-hidden="true">
          <ModernIcon kind=MIcon::Info />
        </span>
        <p>{move || caveat_text()}</p>
      </div>
    </ModernPanel>
  }
}
