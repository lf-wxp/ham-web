//! 带宽 / 码率面板：ATV 宽条、SSTV 窄条、DATV 降码率三步 + 原文 + 脚注。
//!
//! 占宽条只做「宽带 / 话音带宽」的定性比较，条长是版面比例，不是实测带宽；
//! 第三行画的是压缩编码在降码率，不是带宽条。条与三步都是装饰（`aria-hidden`），
//! 三行文字与面板底部的原文整句才是语义来源。

use ham_web_core::atv::ATV_CONCEPTS;
use leptos::prelude::*;

use super::BANDWIDTH_INDEX;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn BandwidthPanel() -> impl IntoView {
  let source = ATV_CONCEPTS[BANDWIDTH_INDEX].1;
  // 三行术语从 core 的概念表派生，不在页面里另抄一份。
  let [atv_term, sstv_term, datv_term] = [0, 1, 2].map(|index| ATV_CONCEPTS[index].0);

  view! {
    <ModernPanel
      class="md-atv-dim md-atv-bw"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.atv-bw-panel")
      meta=TextValue::i18n("knowledge.atv-bw-meta")
    >
      <div class="md-atv-bw-list">
        <div class="md-atv-bw-row" data-kind="width">
          <span class="md-atv-bw-id md-mono">{move || kt_tracked(atv_term)}</span>
          <span class="md-atv-bw-track" aria-hidden="true">
            <i class="md-atv-bw-bar" data-size="wide"></i>
          </span>
          <span class="md-atv-bw-value">{move || t("knowledge.atv-bw-atv")}</span>
        </div>
        <div class="md-atv-bw-row" data-kind="width">
          <span class="md-atv-bw-id md-mono">{move || kt_tracked(sstv_term)}</span>
          <span class="md-atv-bw-track" aria-hidden="true">
            <i class="md-atv-bw-bar" data-size="narrow"></i>
          </span>
          <span class="md-atv-bw-value">{move || t("knowledge.atv-bw-sstv")}</span>
        </div>
        <div class="md-atv-bw-row" data-kind="code">
          <span class="md-atv-bw-id md-mono">{move || kt_tracked(datv_term)}</span>
          <span class="md-atv-bw-track" aria-hidden="true">
            <i class="md-atv-bw-step" data-step="1"></i>
            <i class="md-atv-bw-step" data-step="2"></i>
            <i class="md-atv-bw-step" data-step="3"></i>
          </span>
          <span class="md-atv-bw-value">{move || t("knowledge.atv-bw-datv")}</span>
        </div>
      </div>
      <p class="md-atv-dim-source">
        <span class="md-atv-dim-label">{move || t("knowledge.atv-dim-source-label")}</span>
        {move || kt_tracked(source)}
      </p>
      <ModernPanelFoot>{move || t("knowledge.atv-bw-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
