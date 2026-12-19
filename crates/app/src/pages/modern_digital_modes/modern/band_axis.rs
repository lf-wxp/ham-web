//! 模式台顶部带宽轴：标题 + 对数轴说明 + 24px 轨道与 9 个刻度。
//!
//! 轴与每条模式卡轨道共用同一组刻度与位置函数（`tick_placement`），
//! 轨道左侧留出序号沟槽 + 列距，与模式行轨道逐像素对齐；轴是装饰（`aria-hidden`），
//! 语义由模式卡的原文读数承担。

use ham_web_core::modern_digital_modes::BANDWIDTH_TICKS;
use leptos::prelude::*;

use super::tick_placement;
use crate::i18n::t;

#[component]
pub(super) fn BandAxis() -> impl IntoView {
  let ticks = BANDWIDTH_TICKS
    .iter()
    .map(|tick| {
      let (major, minor, left) = tick_placement(tick);
      view! {
        <i class="md-mdm-axis-tick" data-major=major data-minor=minor style=left>
          <span>{tick.label}</span>
        </i>
      }
    })
    .collect_view();

  view! {
    <div class="md-mdm-axis">
      <div class="md-mdm-axis-top">
        <span class="md-mdm-axis-title">{move || t("knowledge.am-axis-title")}</span>
        <span class="md-mdm-axis-note md-mono">{move || t("knowledge.mdm-axis-note")}</span>
      </div>
      <div class="md-mdm-axis-track" aria-hidden="true">
        {ticks}
      </div>
    </div>
  }
}
