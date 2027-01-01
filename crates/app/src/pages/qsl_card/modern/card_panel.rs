//! 01 卡面剖面面板：刻度 + 四角裁切线 + 140:89 纸面四区 + 图注。
//!
//! 面板走 `ModernPanel` 的 `flush` 正文（刻度、裁切线与纸面贴住面板内沿）；
//! 纸面 `role="group"` + 名称，四个区名是真实文本，装饰（水印 / 裁切线 / 刻度）`aria-hidden`。

use ham_web_core::qsl_card::QSL_REQUIRED;
use leptos::prelude::*;

use super::CARD_ID;
use super::labels::caption_text;
use super::ruler::QslcRuler;
use super::zone::QslcZone;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn QslcCardPanel() -> impl IntoView {
  let zones = (0..QSL_REQUIRED.len())
    .map(|index| view! { <QslcZone index=index /> })
    .collect_view();
  let corners = ["tl", "tr", "bl", "br"]
    .into_iter()
    .map(|corner| {
      view! { <span class="md-qslc-trim-mark" data-corner=corner aria-hidden="true"></span> }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-qslc-card"
      id=CARD_ID
      tabindex="-1"
      title_tag=PanelTitleTag::H2
      title_id="md-qslc-card-title"
      aria_labelledby="md-qslc-card-title"
      flush=true
      title=TextValue::i18n("knowledge.qslc-card-title")
      meta=TextValue::i18n("knowledge.qslc-card-meta")
    >
      <div class="md-qslc-card-body">
        <QslcRuler />
        <div class="md-qslc-stage">
          {corners}
          <figure class="md-qslc-fig">
            <div
              class="md-qslc-paper"
              role="group"
              aria-label=move || t("knowledge.qslc-card-aria")
            >
              <span class="md-qslc-ghost md-display" aria-hidden="true">"QSL"</span>
              {zones}
            </div>
            <figcaption class="md-qslc-caption">{move || caption_text()}</figcaption>
          </figure>
        </div>
      </div>
    </ModernPanel>
  }
}
