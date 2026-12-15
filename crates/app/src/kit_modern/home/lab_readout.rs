//! 首屏传播模拟的读数区：标题与当前方式 / 频率 / 功率状态，加覆盖、损耗、波长、质量四个读数。
//!
//! 放在场景上方、与场景同一列，不压住动画。所有数值都是教学示意（见
//! `ham_web_core::propagation::simulate`）：损耗连同它的参考距离一起显示（`113 dB` 下一行是 `@ 865 km`），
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
  // `sr-only`，用 `aria-describedby` 关联到读数区（`unique_id` 避免同一页出现两个 id）。
  let disclaimer_id = unique_id("lab-disclaimer");

  view! {
    <div class="md-lab-info">
      <div
        class="md-lab-head"
        title=move || t("home.prop-disclaimer")
        aria-describedby=disclaimer_id.clone()
      >
        <span class="sr-only" id=disclaimer_id.clone()>{move || t("home.prop-disclaimer")}</span>
        <h2 class="md-lab-title">{move || t("home.propagation-lab")}</h2>
        <span class="md-lab-live">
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
      </div>
      <div class="md-lab-readouts">
        <div class="md-lab-readout">
          <span class="md-label">{move || t("home.prop-coverage")}</span>
          <span class="md-lab-readout-value">
            {move || format_distance(reading.get().coverage_km)}
          </span>
        </div>
        <div class="md-lab-readout">
          <span class="md-label">{move || t("tools.path-loss")}</span>
          <span class="md-lab-readout-value">
            {move || format!("{:.0} dB", reading.get().loss_db)}
          </span>
          // 只给 dB 会让人以为这是覆盖距离处的损耗：参考距离紧跟在读数下一行，
          // 与损耗成对出现（读屏顺序也是「路径损耗 113 dB @ 865 km」）。
          // 不用 `.md-label`：它是全大写，会把 `km` 写成 `KM`。
          <span class="md-home-note">
            {move || format!("@ {}", format_distance(reading.get().reference_km))}
          </span>
        </div>
        <div class="md-lab-readout">
          <span class="md-label">{move || t("tools.nec-r-wavelength")}</span>
          <span class="md-lab-readout-value">
            {move || format_wavelength(reading.get().wavelength_m)}
          </span>
        </div>
        <div class="md-lab-readout">
          <span class="md-label">{move || t("home.prop-quality")}</span>
          <span class="md-lab-readout-value">
            {move || format!("{}%", reading.get().quality_pct.round())}
          </span>
        </div>
      </div>
    </div>
  }
}
