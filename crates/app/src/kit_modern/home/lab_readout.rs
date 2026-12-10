//! 首屏传播模拟的读数条：当前方式 / 频率 / 功率，加覆盖、损耗、波长、质量四个读数。
//!
//! 放在插画上方、与插画同一列，不压住动画。所有数值都是教学示意（见
//! `ham_web_core::propagation::simulate`）：损耗连同它的参考距离一起显示（`113 dB @ 865 km`），
//! 「示意」写进标签，完整免责说明同时挂在 `title` 与 `sr-only` 节点上，免得读者把它当链路预算。

use ham_web_core::propagation::{LabReading, format_distance, format_frequency, format_wavelength};
use leptos::prelude::*;

use crate::i18n::t;
use crate::util::unique_id;

use super::propagation_lab::mode_key;

#[component]
pub(super) fn LabReadout(
  reading: Memo<LabReading>,
  /// 发射功率只在状态行里显示（不进 `LabReading`：它是输入而不是输出）。
  power_kw: RwSignal<f64>,
) -> impl IntoView {
  let mode = move || reading.get().mode;
  // `title` 只在鼠标悬停时出现，触屏与键盘用户看不到；同一条说明再挂一份
  // `sr-only`，用 `aria-describedby` 关联到读数条（`unique_id` 避免同一页出现两个 id）。
  let disclaimer_id = unique_id("lab-disclaimer");

  view! {
    <div
      class="md-lab-head"
      title=move || t("home.prop-disclaimer")
      aria-describedby=disclaimer_id.clone()
    >
      <span class="sr-only" id=disclaimer_id.clone()>{move || t("home.prop-disclaimer")}</span>
      <span class="md-lab-live">
        <span class="md-label">{move || t("home.propagation-lab")}</span>
        // 标签与读数之间要有文本空格：只靠 flex 的 `gap` 时，读屏把两段拼接成「传播模拟天波」。
        {" "}
        <i class="md-lab-dot" data-mode=move || mode().key() aria-hidden="true"></i>
        <span>
          {move || {
            format!(
              "{} · {} · {:.0} kW",
              t(mode_key(mode())),
              format_frequency(reading.get().freq_mhz),
              power_kw.get(),
            )
          }}
        </span>
      </span>
      <span class="md-lab-readouts">
        <span class="md-lab-readout">
          <span class="md-label">{move || t("home.prop-coverage")}</span>
          <span class="md-lab-readout-value">
            {move || format_distance(reading.get().coverage_km)}
          </span>
        </span>
        <span class="md-lab-readout">
          <span class="md-label">{move || t("home.prop-loss")}</span>
          <span class="md-lab-readout-value">
            // 只给 dB 会让人以为这是覆盖距离处的损耗：参考距离与损耗成对显示。
            {move || {
              let r = reading.get();
              format!("{:.0} dB @ {}", r.loss_db, format_distance(r.reference_km))
            }}
          </span>
        </span>
        <span class="md-lab-readout">
          <span class="md-label">{move || t("tools.nec-r-wavelength")}</span>
          <span class="md-lab-readout-value">
            {move || format_wavelength(reading.get().wavelength_m)}
          </span>
        </span>
        <span class="md-lab-readout">
          <span class="md-label">{move || t("home.prop-quality")}</span>
          <span class="md-lab-readout-value">
            {move || format!("{}%", reading.get().quality_pct.round())}
          </span>
        </span>
      </span>
    </div>
  }
}
