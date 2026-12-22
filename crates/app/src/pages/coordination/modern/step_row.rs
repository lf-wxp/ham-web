//! 泳道的一步：两位步骤号 + 步骤名 + 说明。
//!
//! 步骤与说明来自 `COORDINATION_LANES[lane].steps[step]`（经知识库词典）；
//! `handoff` 为真时（B 泳道最后一步）加金边洗底类，标出它是交接步。

use ham_web_core::coordination::COORDINATION_LANES;
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn StepRow(lane: usize, step: usize, handoff: bool) -> impl IntoView {
  let (name, desc) = COORDINATION_LANES[lane].steps[step];
  let no = format!("{:02}", step + 1);
  let class = if handoff {
    "md-co-step md-co-step--handoff"
  } else {
    "md-co-step"
  };

  view! {
    <li class=class>
      <span class="md-co-step-no md-mono">{no}</span>
      <div class="md-co-step-body">
        <b>{translated(name)}</b>
        <p>{translated(desc)}</p>
      </div>
    </li>
  }
}
