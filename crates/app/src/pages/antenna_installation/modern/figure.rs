//! 架设剖面卡片：卡片头（`架设剖面 / SECTION` + `示意 · 非比例`）+ SVG 示意 +
//! S1–S3 支撑标注 + H/G/F/S 四关键图例 + 读图注。
//!
//! 只有图题下的 SVG 区是 `role="img"` 带完整读屏说明；支撑标注、四关键图例与
//! 读图注在它外面，读屏可当普通文字读出。图只画关系，不标米数刻度与安全区。

use ham_web_core::antenna_installation::install_scale_head;
use ham_web_core::antenna_installation::{INSTALL_GATES, INSTALL_SUPPORTS, SUPPORT_TYPES};
use leptos::prelude::*;

use super::figure_svg::AiFigureSvg;
use super::labels::gate_name_text;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AiFigure() -> impl IntoView {
  let scale_items = INSTALL_SUPPORTS
    .iter()
    .enumerate()
    .map(|(index, support)| {
      let (name, scale, _) = SUPPORT_TYPES[index];
      view! {
        <span data-tone=support.tone>
          <b class="md-mono">{support.no}</b>
          {move || kt_tracked(name)}
          " · "
          <span class="md-mono">
            {move || install_scale_head(&kt_tracked(scale)).to_owned()}
          </span>
        </span>
      }
    })
    .collect_view();
  let key_items = INSTALL_GATES
    .iter()
    .map(|gate| {
      view! {
        <span data-tone=gate.tone>
          <b class="md-mono">{gate.mark}</b>
          {move || gate_name_text(gate.key)}
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-ai-figure">
      <div class="md-ai-figure-head">
        <span>{move || t("knowledge.ai-figure-title")}</span>
        <span class="md-mono">{move || t("knowledge.ai-figure-scale-note")}</span>
      </div>
      <div
        class="md-ai-figure-body"
        role="img"
        aria-label=move || t("knowledge.ai-figure-aria")
      >
        <AiFigureSvg />
      </div>
      <div class="md-ai-figure-scale">{scale_items}</div>
      <div class="md-ai-figure-keys">{key_items}</div>
      <p class="md-ai-figure-note">{move || t("knowledge.ai-figure-note")}</p>
    </div>
  }
}
