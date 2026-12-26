//! 04 功率口径的一格：名称 → 倍率 → 参照读数（`6.5× / 8.15 dBi`、`4.0× / 6 dBd`）。

use ham_web_core::antenna_topics::ATP_GAIN_POWER;
use leptos::prelude::*;

use super::labels::{GAIN_POWER_LABEL_KEYS, gain_power_ratio, gain_power_ref};
use crate::i18n::t;

#[component]
pub(super) fn AtpPowerCell(index: usize) -> impl IntoView {
  let Some(power) = ATP_GAIN_POWER.get(index) else {
    return ().into_any();
  };
  let Some(&label_key) = GAIN_POWER_LABEL_KEYS.get(index) else {
    return ().into_any();
  };
  let ratio = gain_power_ratio(power);
  let reference = gain_power_ref(power);

  view! {
    <div>
      <span>{move || t(label_key)}</span>
      <b class="md-mono">{ratio}</b>
      <i>{reference}</i>
    </div>
  }
  .into_any()
}
