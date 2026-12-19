//! 模式图谱顶部带宽轴：标题 + 对数轴说明 + 22px 轨道与 4 个刻度。
//!
//! 轴与每条模式轨道共用同一组刻度与位置函数（`tick_placement`），轨道左侧
//! 留出序号沟槽 + 列距，与模式行轨道逐像素对齐；轴是装饰（`aria-hidden`），
//! 语义由模式行的原文读数承担。

use ham_web_core::modes::BANDWIDTH_TICKS;
use leptos::prelude::*;

use super::tick_placement;
use crate::i18n::t;

#[component]
pub(super) fn BandAxis() -> impl IntoView {
  let ticks = BANDWIDTH_TICKS
    .iter()
    .map(|tick| {
      let (major, left) = tick_placement(tick);
      view! {
        <i class="md-dm-axis-tick" data-major=major style=left>
          <span>{tick.label}</span>
        </i>
      }
    })
    .collect_view();

  view! {
    <div class="md-dm-axis">
      <div class="md-dm-axis-top">
        <span class="md-dm-axis-title">{move || t("knowledge.am-axis-title")}</span>
        <span class="md-dm-axis-note md-mono">{move || t("knowledge.dm-axis-note")}</span>
      </div>
      <div class="md-dm-axis-track" aria-hidden="true">
        {ticks}
      </div>
    </div>
  }
}
