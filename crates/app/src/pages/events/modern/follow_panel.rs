//! 04 追踪 DX 远征与竞赛：六张编号入口卡，顺序即 `TRACKING_LINKS` 原页顺序。
//!
//! 名称与说明逐字来自页面常量（经知识库词典），不新增第 7 个入口；卡片是普通的站内链接，
//! 面板走默认正文内距（14px）。

use leptos::prelude::*;

use super::follow_card::EvFollowCard;
use super::labels::{follow_intro_text, follow_meta_text};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::pages::events::TRACKING_LINKS;
use crate::ui::TextValue;

#[component]
pub(super) fn EvFollowPanel() -> impl IntoView {
  let cards = (0..TRACKING_LINKS.len())
    .map(|index| view! { <EvFollowCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ev-follow-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-ev-follow-title"
      aria_labelledby="md-ev-follow-title"
      id="md-ev-follow"
      title=TextValue::i18n("knowledge.ev-follow-title")
      meta=TextValue::from(Signal::derive(follow_meta_text))
    >
      <p class="md-ev-follow-intro">{move || follow_intro_text()}</p>
      <div class="md-ev-follow-grid">{cards}</div>
    </ModernPanel>
  }
}
