//! 复盘（reviewing）：顶部一条复盘摘要（成绩 + 逐题索引 + 再挑战），下面 10 张只读题卡。
//!
//! 索引格点一下就跳到对应题；答案行常显、解析默认收起（解析卡由全站共用的
//! `ExplanationCard` 在现代风分支渲染成 `.md-x`）。本轮作答只在内存里，
//! 刷新后复盘消失、今日成绩仍在 —— 这是现有边界，不新增会话恢复。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::ModernVerdictStrip;
use crate::ui::{Button, Size, TextValue, Variant};

use super::super::DailyState;
use super::card::DailyQuestionCard;
use super::model::Readings;

/// 复盘。
#[component]
pub(super) fn ReviewPanel(state: DailyState, readings: Readings) -> impl IntoView {
  let Readings { verdicts, tally } = readings;
  let total = Signal::derive(move || tally.with(|t| t.total()));
  let line = Signal::derive(move || tally.get().done_line());

  // 进入复盘时把焦点（与视口）交给摘要条：从结算点「查看题目」时页面停在原滚动位置，
  // 不回到顶部的话读者看到的是十张题卡的中段。
  let root = NodeRef::<leptos::html::Section>::new();
  Effect::new(move |_| {
    if let Some(el) = root.get() {
      let _ = el.focus();
    }
  });

  view! {
    <section class="md-panel md-daily-review-head" tabindex="-1" node_ref=root>
      <div class="md-daily-review-title">
        <span class="md-label">{move || t("learning.daily-review")}</span>
        <span class="md-daily-review-score">{move || line.get()}</span>
      </div>
      <ModernVerdictStrip
        verdicts=verdicts
        label=TextValue::i18n("learning.daily-verdict-label")
        on_jump=Callback::new(move |index| super::jump_to(index + 1, 0.0))
      />
      <Button
        variant=Variant::Default
        size=Size::Default
        on_click=state.start
      >
        {move || t("learning.try-again")}
      </Button>
      <p class="md-daily-review-note">{move || t("learning.daily-review-note")}</p>
    </section>
    <div class="md-daily-review-list">
      {move || {
        let total = total.get();
        (0..total)
          .map(|index| {
            view! { <DailyQuestionCard
              state=state
              readings=readings
              index=index
              total=total
              review=true
            /> }
          })
          .collect_view()
      }}
    </div>
  }
}
