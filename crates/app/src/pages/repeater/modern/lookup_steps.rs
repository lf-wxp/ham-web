//! 03 的四步流程条：选国家 / 地区 → 查询 → 筛选呼号 / 城市 → 导出 / 地平线。
//!
//! 顺序固定、不可点（`role="list"`，不是 stepper）；右侧的值随查询状态变化：
//! 当前国家、结果条数、筛选 / 总数、最近一次导出的条数。

use leptos::prelude::*;

use super::labels::step_value;
use crate::i18n::t;
use crate::pages::repeater::lookup::RepeaterLookupState;

/// 四步的名称词条（第 2 步沿用查询按钮的 `log.look-up`）。
const STEP_KEYS: [&str; 4] = [
  "knowledge.rpt-step-1",
  "log.look-up",
  "radio.filter-callsign-city",
  "knowledge.rpt-step-4",
];

/// 四步的色调：前两步中性、第 3 步蓝、末步行动色。
const STEP_TONES: [&str; 4] = ["", "blue", "blue", "accent"];

#[component]
pub(super) fn RptLookupSteps(state: RepeaterLookupState, query: RwSignal<String>) -> impl IntoView {
  let steps = STEP_KEYS
    .iter()
    .zip(STEP_TONES)
    .enumerate()
    .map(|(index, (key, tone))| {
      let key = *key;
      view! {
        <span class="md-rpt-step" role="listitem" data-tone=tone>
          <b class="md-mono" aria-hidden="true">
            {format!("{:02}", index + 1)}
          </b>
          <span>{move || t(key)}</span>
          <em class="md-mono">{move || step_value(state, index, &query.get())}</em>
        </span>
      }
    })
    .collect_view();

  view! {
    <div
      class="md-rpt-steps"
      role="list"
      aria-label=Signal::derive(move || t("knowledge.rpt-steps-aria"))
    >
      {steps}
    </div>
  }
}
