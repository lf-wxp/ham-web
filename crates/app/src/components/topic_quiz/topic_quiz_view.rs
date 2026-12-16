//! 专题自测主组件：按当前路由抽取 3 道相关题目并渲染。
//!
//! 它是**全站通用**的页面底部块（`main_content` 在每条路由后挂一次）：当前路由能映射到
//! 一级分类（见 `ham_web_core::topic_quiz`）就抽 3 题，映射不到就什么都不渲染。
//! 因此外壳只用通用面板语言 —— 现代风 `md-panel md-panel-flush` + `md-section-title` +
//! `md-note-row`，与页面上任何一块面板同头同脚，不给自己单开一条强调条或大一号的标题。

use crate::kit_modern::ModernNoteRow;
use crate::ui::{Button, Size, Variant};
use ham_web_core::categories::sub_codes_of;
use ham_web_core::exam::shuffle_in_place;
use ham_web_core::topic_quiz::page_top;
use ham_web_core::{Bank, QuestionItem};
use leptos::prelude::*;
use leptos::task::spawn_local;
use leptos_router::hooks::use_location;

use crate::components::common::PageContainer;
use crate::data;
use crate::i18n::{t, tp};
use crate::util::random;

use super::quiz_question::QuizQuestion;

#[component]
pub fn TopicQuiz() -> impl IntoView {
  let location = use_location();
  let questions = RwSignal::new(Vec::<QuestionItem>::new());
  // 抽中的全量候选：点「换一组」时从这里重新抽，不用再读一次题库。
  let pool = StoredValue::new(Vec::<QuestionItem>::new());
  // 每题判分结果（None = 还没答）。用于「已答 / 答对」计数。
  let verdicts = RwSignal::new(Vec::<Option<bool>>::new());

  Effect::new(move |_| {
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
      if let Ok(qs) = data::load_bank(None, Bank::A, false).await {
        let mut matched: Vec<QuestionItem> = qs
          .iter()
          .filter(|q| q.p_code().is_some_and(|p| codes.contains(&p)))
          .cloned()
          .collect();
        let mut rng = random;
        shuffle_in_place(&mut matched, &mut rng);
        pool.set_value(matched.clone());
        matched.truncate(3);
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
      next.truncate(3);
      verdicts.set(vec![None; next.len()]);
      questions.set(next);
    });
  });

  view! {
    {move || {
      let qs = questions.get();
      if qs.is_empty() {
        return view! { <div></div> }.into_any();
      }
      let total = qs.len();
      let done = move || verdicts.with(|v| v.iter().filter(|x| x.is_some()).count());
      let right = move || verdicts.with(|v| v.iter().filter(|x| **x == Some(true)).count());
      let all_done = move || total > 0 && done() == total;
      if crate::kit::is_modern() {
        return view! {
          <div class="md-page md-related print-hide">
            <section class="md-panel md-panel-flush">
              <div class="md-section-title">
                <h2 class="min-w-0">{move || t("common.quick-3-question-test")}</h2>
                // 题数读实际抽到的条数：候选池不足 3 道时 `truncate(3)` 只会更少，
                // 写死「3 题」会和下面的计数行对不上。
                <span class="md-card-meta md-label">
                  {move || tp("common.quiz-meta", total, &[&total.to_string()])}
                </span>
              </div>
              <ol class="md-quiz-list">
                {qs
                  .into_iter()
                  .enumerate()
                  .map(|(i, q)| {
                    view! {
                      <li class="md-quiz-item">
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
                      </li>
                    }
                  })
                  .collect_view()}
              </ol>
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
            </section>
          </div>
        }
        .into_any();
      }
      view! {
        <PageContainer class="pt-0 pb-10">
          <section class=crate::kit::card_class()>
            <h2 class=crate::kit::card_title_class()>{move || t("common.quick-3-question-test")}</h2>
            <div class="space-y-4 p-4">
              {qs
                .into_iter()
                .enumerate()
                .map(|(i, q)| {
                  view! {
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
                  }
                })
                .collect_view()}
            </div>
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
          </section>
        </PageContainer>
      }
      .into_any()
    }}
  }
}
