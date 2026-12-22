//! 要点面板：4 条使用要点 + 虚线框空区口径（数字由实体表派生）。

use ham_web_core::zone::ZONE_TIPS;
use leptos::prelude::*;

use super::caveat_text;
use super::tip_row::ZnTipRow;
use crate::i18n::{t, tp};
use crate::kit_modern::{MIcon, ModernIcon, ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

pub(super) const TIPS_ID: &str = "md-zn-tips";
pub(super) const TIPS_TITLE_ID: &str = "md-zn-tips-title";

#[component]
pub(super) fn ZnTips() -> impl IntoView {
  let rows = (0..ZONE_TIPS.len())
    .map(|index| view! { <ZnTipRow index=index /> })
    .collect_view();
  let count = ZONE_TIPS.len();
  let meta = TextValue::from(Signal::derive(move || {
    tp("knowledge.cw-tip-count", count, &[&count.to_string()])
  }));

  view! {
    <ModernPanel
      class="md-zn-panel md-zn-tips"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id=TIPS_TITLE_ID
      id=TIPS_ID
      aria_labelledby=TIPS_TITLE_ID
      title=Signal::derive(move || t("knowledge.zn-tips-panel"))
      meta=meta
    >
      <ol class="md-zn-tips-body">{rows}</ol>
      <div class="md-zn-caveat">
        <span class="md-zn-caveat-mark" aria-hidden="true">
          <ModernIcon kind=MIcon::Info />
        </span>
        <p>{move || caveat_text()}</p>
      </div>
    </ModernPanel>
  }
}
