//! 题面面板：只读的共享 `QuestionCard`（不新造题卡），加载 / 空来源在同一块面板里降级。
//!
//! 答案行与解析只随阶段揭示（`show_answer` / `show_explanation` 是派生信号，不在本组件
//! 或题卡闭包里直接读 `phase`，避免每个阶段都重建整张题卡）。面板头 meta 标只读边界；
//! 面板自身带一层描边，内层 `.md-q` 的描边在页面 CSS 里压平，避免双 border。

use ham_web_core::listen::Phase;
use leptos::prelude::*;

use super::ListenState;
use super::labels::{bank_of, question_meta, source_label};
use crate::components::common::{EmptyState, LoadingBlock};
use crate::components::question_card::QuestionCard;
use crate::i18n::t;
use crate::kit_modern::ModernPanel;
use crate::ui::TextValue;

#[component]
pub(super) fn ListenQuestion(state: ListenState) -> impl IntoView {
  let meta = Signal::derive(move || {
    question_meta(matches!(
      state.phase.get(),
      Some(Phase::Answer | Phase::Explain)
    ))
  });
  let body = move || {
    if state.loading.get() {
      return view! {
        <div class="md-listen-question-state">
          // `aria-live` 由 `LoadingBlock` 的 `role="status"` 提供（状态行在加载时关闭 live）。
          <LoadingBlock label=Signal::derive(move || t("exam.loading-questions-ellipsis")) />
        </div>
      }
      .into_any();
    }
    let index = state.index.get();
    let Some(question) = state.questions.with(|qs| qs.get(index).cloned()) else {
      return view! {
        <div class="md-listen-question-state">
          <EmptyState
            plain=true
            title=Signal::derive(move || t("exam.no-questions-here-yet"))
            description=Signal::derive(move || t("exam.listen-empty-hint"))
          />
        </div>
      }
      .into_any();
    };
    let total = state.questions.with(|qs| qs.len());
    let kind_label = question.kind.label();
    let source = state.settings.with_untracked(|s| s.source);
    let source_bank = bank_of(source);
    let head_meta = Signal::derive(move || format!("{} · {}", source_label(source), t(kind_label)));
    let revealed =
      Signal::derive(move || matches!(state.phase.get(), Some(Phase::Answer | Phase::Explain)));
    // 解析正文随朗读节奏：「答案」阶段只给判分标题，进入「解析」阶段才展开正文。
    let show_body = Signal::derive(move || matches!(state.phase.get(), Some(Phase::Explain)));
    view! {
      <QuestionCard
        index=index
        total=total
        question=question.clone()
        selected=Signal::stored(Vec::<String>::new())
        on_change=Callback::new(|_: Vec<String>| {})
        show_answer=revealed
        read_only=Signal::stored(true)
        reveal_unanswered=true
        bank=source_bank
        head_meta=Some(head_meta)
        explanation=Some(Signal::stored(question.explanation.clone()))
        show_explanation=Some(show_body)
      />
    }
    .into_any()
  };

  view! {
    <ModernPanel
      class="md-listen-question"
      title=TextValue::i18n("exam.listen-question")
      meta=TextValue::from(meta)
      aria_label=TextValue::i18n("exam.current-question")
      flush=true
    >
      {body}
    </ModernPanel>
  }
}
