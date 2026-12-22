//! 要点的 01–04 操作提醒（第 4 条在 `ZONE_TIPS` 里是 ITU 分区用途说明）。

use ham_web_core::zone::ZONE_TIPS;
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn ZnTipRow(index: usize) -> impl IntoView {
  let text = ZONE_TIPS[index];
  let no = format!("{:02}", index + 1);

  view! {
    <li class="md-zn-tip-row">
      <span class="md-zn-tip-no md-mono" aria-hidden="true">{no}</span>
      <p>{translated(text)}</p>
    </li>
  }
}
