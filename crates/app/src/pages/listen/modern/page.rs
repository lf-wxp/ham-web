//! 现代风听题模式页：页头 → 接收机 → 题面 → 调谐。
//!
//! 走带在题面之前（通勤时不用先滚过长题卡才能暂停）；页面只有一题，不需要 `Deferred`，
//! 也没有列表、图表或循环动画。

use leptos::prelude::*;

use super::ListenState;
use super::head::ListenHead;
use super::question::ListenQuestion;
use super::receiver::ListenReceiver;
use super::tuning::ListenTuning;

#[component]
pub(crate) fn ModernListenPage(state: ListenState) -> impl IntoView {
  // 读数 meta 里的分类名是 core 中文原文（题源行的分类码查询）；词典晚到时跟着换。
  crate::data::use_knowledge_i18n();
  view! {
    <div class="md-root">
      <div class="md-page md-listen-page">
        <ListenHead />
        <div class="md-listen-body">
          <ListenReceiver state=state />
          <ListenQuestion state=state />
          <ListenTuning state=state />
        </div>
      </div>
    </div>
  }
}
