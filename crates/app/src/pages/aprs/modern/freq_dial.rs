//! 频率尺：144.300–145.200 MHz 等比；10 根刻度（4 根主刻度带标签）+ 4 个频点。
//!
//! 刻度与频点共用 `ham_web_core::aprs::dial_pos` / `AprFreqGroup::pos`，图上与读数不会互相矛盾；
//! 144.640 MHz 用双环点标出中国与日本共用。图形绘制区 `.md-apr-rail-plot` 为 `role="img"`
//! 并带完整读屏名，内部尺、刻度、点与文字全部 `aria-hidden`；标题、范围注与脚注留在图外，
//! 读屏可正常读到「不表示功率、带宽或使用条件」等读者提示。`<480` 频点标签与区域标签按
//! 奇偶分两行，避免 144.640 与 144.800 在窄屏上重叠。

use ham_web_core::aprs::{APR_DIAL_TICKS, APR_FREQ_GROUPS, APRS_FREQS, dial_pos, freq_value};
use leptos::prelude::*;

use super::dial_aria_text;
use crate::data::kt_tracked;
use crate::i18n::{t, tf};
use crate::kit_modern::{flag_attr, left_style};

#[component]
pub(super) fn FreqDial() -> impl IntoView {
  let ticks = APR_DIAL_TICKS
    .iter()
    .map(|tick| {
      let label = tick.label;
      let tick_label = (!label.is_empty()).then(|| view! { <span>{label}</span> });
      view! {
        <i
          class="md-apr-tick"
          data-major=flag_attr(tick.major)
          style=left_style(dial_pos(tick.mhz))
          aria-hidden="true"
        >
          {tick_label}
        </i>
      }
    })
    .collect_view();

  let markers = APR_FREQ_GROUPS
    .iter()
    .map(|group| {
      let freq = freq_value(APRS_FREQS[group.source].0);
      let region_label = move || match group.dial_label {
        Some(label) => kt_tracked(label),
        None => {
          let first = kt_tracked(group.regions[0].name);
          let second = kt_tracked(group.regions[1].name);
          tf("knowledge.apr-dial-shared-regions", &[&first, &second])
        }
      };
      view! {
        <span
          class="md-apr-marker"
          data-tone=group.tone.as_str()
          data-shared=flag_attr(group.shared())
          style=left_style(group.pos())
        >
          <span class="md-apr-marker-dot" aria-hidden="true"></span>
          <span class="md-apr-marker-label md-mono">{freq}</span>
          <span class="md-apr-marker-region">{region_label}</span>
        </span>
      }
    })
    .collect_view();

  view! {
    <div class="md-apr-rail">
      <div class="md-apr-rail-head">
        <span>{move || t("knowledge.apr-dial-title")}</span>
        <span class="md-apr-rail-note md-mono">{move || t("knowledge.apr-dial-range")}</span>
      </div>
      <div class="md-apr-rail-plot" role="img" aria-label=dial_aria_text>
        <div class="md-apr-rail-line" aria-hidden="true">
          {ticks}
        </div>
        {markers}
      </div>
      <p class="md-apr-rail-foot">{move || t("knowledge.apr-dial-foot")}</p>
    </div>
  }
}
