//! 答题控制台：吸顶会话条 + 8/4 双栏（左 10 张题卡、右答题卡）。
//!
//! 保留「10 题同页、任意顺序作答」的现有行为：题目顺序固定为抽题顺序，卡片之间的
//! 导航只由答题卡承担。窄屏先排答题卡再排题目流（设计板 §2.5）。

use leptos::prelude::*;

use super::super::DailyState;
use super::card::DailyQuestionCard;
use super::model::Readings;
use super::session_bar::SessionBar;
use super::sheet_panel::SheetPanel;

/// 答题中。
#[component]
pub(super) fn RunningView(state: DailyState, readings: Readings) -> impl IntoView {
  let total = Signal::derive(move || state.questions.with(|qs| qs.len()));

  view! {
    <SessionBar state=state readings=readings />
    <div class="md-daily-grid md-daily-grid--running">
      <div class="md-daily-stream">
        {move || {
          let total = total.get();
          (0..total)
            .map(|index| {
              view! { <DailyQuestionCard state=state readings=readings index=index total=total /> }
            })
            .collect_view()
        }}
      </div>
      <aside class="md-daily-rail">
        <SheetPanel readings=readings />
      </aside>
    </div>
  }
}
