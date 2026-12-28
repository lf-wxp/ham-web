//! 专题自测主组件：按当前路由抽取 3 道相关题目并渲染。
//!
//! 它是**全站通用**的页面底部块（`main_content` 在每条路由后挂一次）：当前路由能映射到
//! 一级分类（见 `ham_web_core::topic_quiz`）就抽 3 题，映射不到就什么都不渲染。
//! 与相关主题共用 `SectionCard`。现代风每道题自带内距和分隔线，正文贴边。

use crate::kit_modern::{ModernNoteRow, ModernPanelBody};
use crate::ui::{Button, Size, Variant};
use ham_web_core::categories::sub_codes_of;
use ham_web_core::exam::shuffle_in_place;
use ham_web_core::topic_quiz::{TOPIC_QUIZ_SIZE, page_top};
use ham_web_core::{Bank, QuestionItem};
use leptos::prelude::*;
use leptos::task::spawn_local;
use leptos_router::hooks::use_location;

use crate::components::common::{PageContainer, SectionCard};
use crate::data;
use crate::i18n::{t, tp};
use crate::theme::use_display_prefs;
use crate::util::random;

use super::quiz_question::QuizQuestion;

#[component]
pub fn TopicQuiz() -> impl IntoView {
  let location = use_location();
  let prefs = use_display_prefs();
  let questions = RwSignal::new(Vec::<QuestionItem>::new());
  // 抽中的全量候选：点「换一组」时从这里重新抽，不用再读一次题库。
  let pool = StoredValue::new(Vec::<QuestionItem>::new());
  // 每题判分结果（None = 还没答）。用于「已答 / 答对」计数。
  let verdicts = RwSignal::new(Vec::<Option<bool>>::new());

  Effect::new(move |_| {
    // 关闭后不加载题库并清掉已有题目：再次打开时按当前路由重新抽题。
    if !prefs.topic_quiz() {
      pool.set_value(Vec::new());
      questions.set(Vec::new());
      verdicts.set(Vec::new());
      return;
    }
    let route = location.pathname.get();
    let Some(top) = page_top(&route) else {
      questions.set(Vec::new());
      return;
    };
    let codes = sub_codes_of(top);
    if codes.is_empty() {
      questions.set(Vec::new());
      return;
    }
    let codes: Vec<&'static str> = codes;
    spawn_local(async move {
      if !prefs.topic_quiz_now() {
        return;
      }
      if let Ok(qs) = data::load_bank(None, Bank::A, false).await {
        if !prefs.topic_quiz_now() {
          return;
        }
        let mut matched: Vec<QuestionItem> = qs
          .iter()
          .filter(|q| q.p_code().is_some_and(|p| codes.contains(&p)))
          .cloned()
          .collect();
        let mut rng = random;
        shuffle_in_place(&mut matched, &mut rng);
        pool.set_value(matched.clone());
        matched.truncate(TOPIC_QUIZ_SIZE);
        verdicts.set(vec![None; matched.len()]);
        questions.set(matched);
      }
    });
  });

  let reshuffle = Callback::new(move |()| {
    pool.with_value(|all| {
      if all.is_empty() {
        return;
      }
      let mut next = all.clone();
      let mut rng = random;
      shuffle_in_place(&mut next, &mut rng);
      next.truncate(TOPIC_QUIZ_SIZE);
      verdicts.set(vec![None; next.len()]);
      questions.set(next);
    });
  });

  view! {
    {move || {
      if !prefs.topic_quiz() {
        return view! { <div></div> }.into_any();
      }
      let qs = questions.get();
      if qs.is_empty() {
        return view! { <div></div> }.into_any();
      }
      let total = qs.len();
      let done = move || verdicts.with(|v| v.iter().filter(|x| x.is_some()).count());
      let right = move || verdicts.with(|v| v.iter().filter(|x| **x == Some(true)).count());
      let all_done = move || total > 0 && done() == total;
      let modern = crate::kit::is_modern();
      let title = Signal::derive(move || t("common.quick-3-question-test"));
      let items = qs
        .into_iter()
        .enumerate()
        .map(|(i, q)| {
          let question = view! {
            <QuizQuestion
              q=q
              index=i + 1
              on_verdict=Callback::new(move |ok: bool| {
                verdicts.update(|v| {
                  if let Some(slot) = v.get_mut(i) {
                    *slot = Some(ok);
                  }
                });
              })
            />
          };
          if modern {
            view! { <li class="md-quiz-item">{question}</li> }.into_any()
          } else {
            question.into_any()
          }
        })
        .collect_view();
      if modern {
        return view! {
          <div class="md-page md-related print-hide">
            <SectionCard
              title=title
              // 候选池不足 3 道时，题数与下方计数行都按实际抽到的条数显示。
              meta=ViewFn::from(move || tp("common.quiz-meta", total, &[&total.to_string()]))
            >
              <ModernPanelBody flush=true>
                <ol class="md-quiz-list">{items}</ol>
                <ModernNoteRow
                  bordered=true
                  aside=ViewFn::from(move || {
                    view! {
                      <Button
                        variant=Variant::Outline
                        size=Size::Sm
                        on_click=Callback::new(move |_| reshuffle.run(()))
                      >
                        {move || t("common.quiz-retry")}
                      </Button>
                    }
                  })
                >
                  <span class="md-quiz-score" aria-live="polite">
                    <span class="md-label">{move || t("exam.answered-summary")}</span>
                    <span class="md-mono">{move || format!("{}/{}", done(), total)}</span>
                    <span class="md-label">{move || t("exam.correct-summary")}</span>
                    <span class="md-mono">{move || right().to_string()}</span>
                    {move || {
                      all_done()
                        .then(|| {
                          view! {
                            <span class="md-quiz-summary" data-all=move || (right() == total).to_string()>
                              {move || t("common.quiz-summary")}
                            </span>
                          }
                        })
                    }}
                  </span>
                </ModernNoteRow>
              </ModernPanelBody>
            </SectionCard>
          </div>
        }
        .into_any();
      }
      view! {
        <PageContainer class="pt-0 pb-10">
          <SectionCard title=title>
            <div class="space-y-4 p-4">{items}</div>
            <div class="flex flex-wrap items-center gap-3 border-t px-4 py-3">
              <span class="text-xs text-muted-foreground">
                {move || t("exam.answered-summary")} " " {move || format!("{}/{}", done(), total)}
                " · " {move || t("exam.correct-summary")} " " {move || right().to_string()}
              </span>
              <Button
                variant=Variant::Outline
                size=Size::Sm
                class="ml-auto"
                on_click=Callback::new(move |_| reshuffle.run(()))
              >
                {move || t("common.quiz-retry")}
              </Button>
            </div>
          </SectionCard>
        </PageContainer>
      }
      .into_any()
    }}
  }
}
