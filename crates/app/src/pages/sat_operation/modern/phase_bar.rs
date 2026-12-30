//! 01 六拍相位条：4 段 chips（01 / 02–03 / 04–05 / 06），与 6 张步骤卡的列宽按 1 : 2 : 2 : 1 对齐。
//!
//! `>=1024` 显示；更窄时隐藏相位条，改由每张步骤卡显示相位短标签。

use ham_web_core::sat_operation::SAT_PHASES;
use leptos::prelude::*;

use super::labels::phase_key;
use crate::i18n::t;

#[component]
pub(super) fn SoPhaseBar() -> impl IntoView {
  let cells = SAT_PHASES
    .iter()
    .enumerate()
    .map(|(index, meta)| {
      let tone = meta.tone;
      let range = meta.range;
      let code = meta.en;
      view! {
        <span role="listitem" data-tone=tone>
          <b class="md-mono">{range}</b>
          <i>{move || t(phase_key(index))}</i>
          <em class="md-mono">{code}</em>
        </span>
      }
    })
    .collect_view();

  view! {
    <div
      class="md-so-phasebar"
      role="list"
      aria-label=move || t("knowledge.so-phasebar-aria")
    >
      {cells}
    </div>
  }
}
