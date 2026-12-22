//! 页头右栏「频点分布」：6 行计数条，只表条数、不是频率轴。
//!
//! 每行是「组号 + 短名 + 条形 + 条数」，条宽按最大组条数归一；组短名与语义色来自
//! `FREQ_GROUP_META`，计数与条宽由 `FREQ_GROUPS` 长度派生。

use ham_web_core::frequencies::{FREQ_GROUP_META, FREQ_GROUPS, max_group_freqs};
use leptos::prelude::*;

use super::{dist_total_text, translated};
use crate::i18n::t;
use crate::kit_modern::width_style;

#[component]
pub(super) fn DistributionPanel() -> impl IntoView {
  let max = max_group_freqs();
  let rows = (0..FREQ_GROUPS.len())
    .map(|index| {
      let group = &FREQ_GROUPS[index];
      let meta = FREQ_GROUP_META[index];
      let percent = if max == 0 {
        0.0
      } else {
        group.freqs.len() as f64 / max as f64 * 100.0
      };
      let no = format!("{:02}", index + 1);
      let count = group.freqs.len().to_string();
      view! {
        <li class="md-fr-dist-row" data-tone=meta.tone.as_str()>
          <span class="md-fr-dist-no md-mono" aria-hidden="true">{no}</span>
          <span class="md-fr-dist-name">{translated(meta.short)}</span>
          <span class="md-fr-dist-bar" aria-hidden="true">
            <i style=width_style(percent)></i>
          </span>
          <span class="md-fr-dist-n md-mono">{count}</span>
        </li>
      }
    })
    .collect_view();

  view! {
    <div class="md-fr-dist">
      <div class="md-fr-dist-head">
        <span>{move || t("knowledge.frq-dist-title")}</span>
        <span class="md-mono">{move || dist_total_text()}</span>
      </div>
      <ul class="md-fr-dist-list">{rows}</ul>
      <p class="md-fr-dist-note">{move || t("knowledge.frq-dist-note")}</p>
    </div>
  }
}
