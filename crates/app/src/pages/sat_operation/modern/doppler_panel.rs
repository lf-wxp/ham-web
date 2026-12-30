//! 03 多普勒补偿：方向屏 + 3 站卡 + 1 条方向卡。
//!
//! 4 条顺序照 `DOPPLER_TIPS` / `SAT_DOPPLER_META`；AOS / TCA / LOS 与 ±3～5 kHz 只在
//! 原文出现的位置出现。`>=1024` 左方向屏右 4 条，`<1024` 方向屏在上、4 条在下
//! （`720–1023` 2 × 2 且第 4 条跨两列）。

use ham_web_core::sat_operation::DOPPLER_TIPS;
use leptos::prelude::*;

use super::doppler_card::SoDopplerCard;
use super::doppler_scope::SoDopplerScope;
use super::labels::{doppler_meta_text, doppler_title_text};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn SoDopplerPanel() -> impl IntoView {
  let cards = (0..DOPPLER_TIPS.len())
    .map(|index| view! { <SoDopplerCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-so-doppler-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-so-doppler-title"
      aria_labelledby="md-so-doppler-title"
      id="md-so-doppler"
      title=TextValue::from(Signal::derive(doppler_title_text))
      meta=TextValue::from(Signal::derive(doppler_meta_text))
    >
      <p class="md-so-lead">{move || t("knowledge.so-doppler-intro")}</p>
      <div class="md-so-dop-body">
        <SoDopplerScope />
        <div
          class="md-so-dop-list"
          role="list"
          aria-label=move || t("knowledge.doppler-compensation")
        >
          {cards}
        </div>
      </div>
    </ModernPanel>
  }
}
