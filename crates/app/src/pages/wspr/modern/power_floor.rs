//! 03 左栏「功率下限 / POWER FLOOR」：0 dBm = 1 mW 的静态刻度。
//!
//! 不是滑块、旋钮或读数轴：没有可拖控件，只画底线 + 斜线阴影 + 左侧一枚点；
//! 底行写「编码下限 / 可低至 mW 级」，底部一句取自第 1 条要点。

use ham_web_core::wspr::WP_POWER_FLOOR;
use leptos::prelude::*;

use super::translated;
use crate::i18n::t;

#[component]
pub(super) fn WpPowerFloor() -> impl IntoView {
  view! {
    <div class="md-wp-power">
      <div class="md-wp-power-head">
        <span>{move || t("knowledge.wspr-power-title")}</span>
        <span class="md-mono">"dBm"</span>
      </div>
      <div class="md-wp-power-read">
        <span class="md-wp-power-zero md-mono">{translated(WP_POWER_FLOOR.zero)}</span>
        <span class="md-wp-power-eq">
          {"= "}
          <b class="md-mono">{translated(WP_POWER_FLOOR.eq)}</b>
        </span>
      </div>
      <div class="md-wp-power-scale" aria-hidden="true"></div>
      <div class="md-wp-power-foot">
        <span>{translated(WP_POWER_FLOOR.label)}</span>
        <span>{translated(WP_POWER_FLOOR.sub)}</span>
      </div>
      <p class="md-wp-power-note">{translated(WP_POWER_FLOOR.note)}</p>
    </div>
  }
}
