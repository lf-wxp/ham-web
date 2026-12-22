//! 04 信号格式 / SIGNAL FORMAT：左侧说明 + 4 级 −10 dB 功率阶梯，右侧金边「末划判读」块。
//!
//! 功率条宽度取 `DASH_BAR_WIDTHS`（等距示意，不是线性功率比例），透明度由 `data-step` 控制。

use ham_web_core::beacons::{DASH_BAR_WIDTHS, DASH_POWERS};
use leptos::prelude::*;

use super::{sig_meta_text, translated};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn BcSignal() -> impl IntoView {
  let rows = DASH_POWERS
    .iter()
    .enumerate()
    .map(|(index, &(label, power))| {
      let step = format!("{}", index + 1);
      let width = format!("--w:{}", DASH_BAR_WIDTHS[index]);
      let power = format!("{power}");
      view! {
        <li class="md-bc-dash" data-step=step>
          <span class="md-bc-dash-name">{translated(label)}</span>
          <span class="md-bc-dash-read">
            <b class="md-mono">{power}</b>
            <i class="md-mono">"W"</i>
          </span>
          <span class="md-bc-dash-bar" aria-hidden="true">
            <i style=width></i>
          </span>
        </li>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-bc-sig"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-bc-sig-title"
      aria_labelledby="md-bc-sig-title"
      title=TextValue::i18n("knowledge.bc-sig-title")
      meta=TextValue::from(Signal::derive(sig_meta_text))
    >
      <div class="md-bc-sig-body">
        <div class="md-bc-sig-main">
          <p class="md-bc-sig-lede">
            {move || t("knowledge.each-station-transmits-for")}
          </p>
          <ol class="md-bc-dash-list">{rows}</ol>
          <p class="md-bc-sig-note">
            {move || t("knowledge.bc-sig-bar-note")}
          </p>
        </div>
        <div class="md-bc-last">
          <span class="md-bc-last-kicker md-mono">
            {move || t("knowledge.bc-last-kicker")}
          </span>
          <p>{move || t("knowledge.the-last-dash-you")}</p>
        </div>
      </div>
    </ModernPanel>
  }
}
