//! 03 开台三则：3 张要点卡（编号 / 英文微标 / 字形 / 摘词标题 / 摘词 / 整句）。
//!
//! 三条顺序照 `MICROWAVE_TIPS` / `MW_TIP_META`；标题与摘词只从原句截词，完整整句经
//! `kt_tracked` 走知识库词典；面板口径只有可读计数与三条的边界名。

use ham_web_core::microwave::MW_TIP_META;
use leptos::prelude::*;

use super::labels::tips_meta_text;
use super::tip_card::MwTipCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn MwTipsPanel() -> impl IntoView {
  let cards = (0..MW_TIP_META.len())
    .map(|index| view! { <MwTipCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-mw-tips-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-mw-tips-title"
      aria_labelledby="md-mw-tips-title"
      id="md-mw-tips"
      title=TextValue::i18n("knowledge.mw-tips-title")
      meta=TextValue::from(Signal::derive(tips_meta_text))
    >
      <p class="md-mw-intro-p">{move || t("knowledge.mw-tips-intro")}</p>
      <div class="md-mw-tip-grid">{cards}</div>
    </ModernPanel>
  }
}
