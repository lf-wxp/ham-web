//! 04 低频段窗口：左侧 160 / 80 读数与窗口旗标，右侧四条要点（01–04 + 旗标 + 整句）。
//!
//! 四条要点取自 `LOW_BAND_TIPS`；窗口说明行、窗口旗标与逐条标签取自 core 的派生常量。

use ham_web_core::propagation::{
  LOW_BAND_CAPTION, LOW_BAND_TIP_TAGS, LOW_BAND_TIPS, LOW_BAND_WINDOW_TAGS,
};
use leptos::prelude::*;

use super::{low_meta_text, translated};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn LowBandPanel() -> impl IntoView {
  let window_tags = LOW_BAND_WINDOW_TAGS
    .iter()
    .map(|&tag| view! { <span class="md-pr-tag">{translated(tag)}</span> })
    .collect_view();
  let items = (0..LOW_BAND_TIPS.len())
    .map(|index| {
      let no = format!("{:02}", index + 1);
      view! {
        <li class="md-pr-low-item">
          <span class="md-pr-low-no md-mono" aria-hidden="true">{no}</span>
          <div class="md-pr-low-main">
            <span class="md-pr-low-tag">{translated(LOW_BAND_TIP_TAGS[index])}</span>
            <p>{translated(LOW_BAND_TIPS[index])}</p>
          </div>
        </li>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pr-low"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-pr-low-title"
      aria_labelledby="md-pr-low-title"
      title=TextValue::i18n("knowledge.prp-low-title")
      meta=TextValue::from(Signal::derive(low_meta_text))
    >
      <div class="md-pr-low-body">
        <div class="md-pr-low-figure">
          <span class="md-pr-low-kicker md-mono">{move || t("knowledge.prp-low-kicker")}</span>
          <div class="md-pr-low-read">
            <span>"160"</span>
            <i class="md-mono">"m"</i>
            <b>"/"</b>
            <span>"80"</span>
            <i class="md-mono">"m"</i>
          </div>
          <p class="md-pr-low-caption">{translated(LOW_BAND_CAPTION)}</p>
          <div class="md-pr-low-tags">{window_tags}</div>
        </div>
        <ol class="md-pr-low-list">{items}</ol>
      </div>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.prp-low-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
