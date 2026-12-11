//! 每日挑战：每天一组 10 题限时闯关，同一天抽到同一组题，交卷计分并计入打卡。
//!
//! 两套皮肤各一份视图：现代风走 [`modern::ModernDailyChallenge`]（今日简报 →
//! 答题控制台 → 结算 → 复盘四个节拍），像素风保留本文件里的旧版式。抽题、计时、
//! 判分、成绩落盘只有一处（[`DailyState`]），两种界面读同一份状态。

mod modern;

use std::collections::HashMap;
use std::sync::Arc;
use std::time::Duration;

use ham_web_core::daily_challenge::{
  CHALLENGE_COUNT, CHALLENGE_MINUTES, DailyResult, DailyResults, current_streak, longest_streak,
  pick_daily,
};
use ham_web_core::{Bank, ExamScore, QuestionItem};
use leptos::prelude::*;
use leptos::task::spawn_local;
use leptos_router::hooks::use_navigate;

use crate::components::common::{ExplanationCard, PageContainer, PageHeader};
use crate::components::question_card::QuestionCard;
use crate::data;
use crate::i18n::{bank_class, t, tf, tp};
use crate::pages::{bank_href, use_bank_query, use_no_site_footer};
use crate::ui::{Button, Chip, ChipGroup, Size, Variant};
use crate::util::{local_today, now_ms, set_title, storage};
use modern::ModernDailyChallenge;

const KEY: &str = "daily-challenge";

fn load_results() -> DailyResults {
  storage::get_json(KEY).unwrap_or_default()
}

fn save_results(r: &DailyResults) {
  storage::set_json(KEY, r);
}

/// 每日挑战的页面状态：现代风面板与像素风视图共用一份。
///
/// 全部字段都是 arena 分配的句柄（`RwSignal` / `Memo` / `StoredValue` / `Callback`），
/// 可以按值传给子组件，切题库 / 交卷 / 开始都只改这一处。
#[derive(Clone, Copy)]
pub(crate) struct DailyState {
  pub(crate) questions: RwSignal<Arc<Vec<QuestionItem>>>,
  pub(crate) answers: RwSignal<HashMap<String, Vec<String>>>,
  pub(crate) loading: RwSignal<bool>,
  pub(crate) started: RwSignal<bool>,
  pub(crate) finished: RwSignal<bool>,
  pub(crate) reviewing: RwSignal<bool>,
  pub(crate) remaining: RwSignal<i64>,
  pub(crate) results: RwSignal<DailyResults>,
  pub(crate) bank: Memo<Bank>,
  pub(crate) today: StoredValue<String>,
  /// 开始 / 再挑战一次：清空作答、重置倒计时。
  pub(crate) start: Callback<()>,
  /// 交卷：判分、写打卡与练习统计。
  pub(crate) submit: Callback<()>,
  /// 交卷后的「查看题目」：进入逐题复盘。
  pub(crate) show_review: Callback<()>,
  /// 切题库：导航到 `/daily-challenge?bank=…`（会重新抽题、清空本轮）。
  pub(crate) navigate_bank: Callback<String>,
}

#[component]
pub fn DailyChallengePage() -> impl IntoView {
  set_title("learning.daily-challenge");
  use_no_site_footer();
  crate::kit_modern::use_page_mode("quiz");
  let modern = crate::kit::is_modern_at_mount();
  let (version, bank) = use_bank_query();
  let navigate = use_navigate();

  let today = local_today();
  // `StoredValue` 是 Copy，便于在多个闭包中共享今日日期。
  let today_sv = StoredValue::new(today.clone());
  let questions = RwSignal::new(Arc::<Vec<QuestionItem>>::new(Vec::new()));
  let answers = RwSignal::new(HashMap::<String, Vec<String>>::new());
  let loading = RwSignal::new(true);
  let started = RwSignal::new(false);
  let finished = RwSignal::new(false);
  // 交卷后点「查看题目」进入的逐题回顾态；与 `started` / `finished` 互斥。
  let reviewing = RwSignal::new(false);
  let deadline = RwSignal::new(0i64);
  let remaining = RwSignal::new(i64::from(CHALLENGE_MINUTES) * 60);
  let results = RwSignal::new(load_results());

  // 加载题库并按今日日期确定性抽题。
  Effect::new(move |_| {
    let (v, b, day) = (version.get(), bank.get(), today_sv.get_value());
    questions.set(Arc::new(Vec::new()));
    answers.set(HashMap::new());
    started.set(false);
    finished.set(false);
    reviewing.set(false);
    loading.set(true);
    spawn_local(async move {
      if let Ok(qs) = data::load_bank(v.as_deref(), b, true).await {
        let idx = pick_daily(qs.len(), &day, CHALLENGE_COUNT);
        let picked: Vec<QuestionItem> =
          idx.into_iter().filter_map(|i| qs.get(i).cloned()).collect();
        questions.set(Arc::new(picked));
      }
      loading.set(false);
    });
  });

  let submit = Callback::new(move |_| {
    let qs = questions.get_untracked();
    let ans = answers.get_untracked();
    let score = ExamScore::calculate(&qs, |q, pos| ans.get(&q.answer_key(pos)).map(Vec::as_slice));
    // 计入错题本、分类统计与每日打卡（重做也按真实作答累计）。
    let items: Vec<(&QuestionItem, &[String])> = qs
      .iter()
      .enumerate()
      .filter_map(|(pos, q)| {
        let key = q.answer_key(pos);
        ans.get(&key).map(|a| (q, a.as_slice()))
      })
      .collect();
    // 实际作答用时 = 现在 - 开始时间（开始时间由 deadline 反推）。
    let started_at = deadline.get_untracked() - i64::from(CHALLENGE_MINUTES) * 60_000;
    let elapsed = (now_ms() - started_at).max(0) as u64;
    let per = if items.is_empty() {
      0
    } else {
      elapsed / items.len() as u64
    };
    crate::study::record_many(items.into_iter().map(|(q, a)| (q, a, per)));
    results.update(|r| {
      r.record(
        &today_sv.get_value(),
        DailyResult {
          correct: score.correct,
          total: score.total,
        },
      );
    });
    save_results(&results.get_untracked());
    started.set(false);
    finished.set(true);
  });

  // 计时器：每秒刷新剩余时间，超时自动交卷。
  Effect::new(move |_| {
    if !started.get() {
      return;
    }
    let Ok(interval) = set_interval_with_handle(
      move || {
        let left = ((deadline.get_untracked() - now_ms()).max(0) + 999) / 1000;
        remaining.set(left);
        if left <= 0 {
          submit.run(());
        }
      },
      Duration::from_secs(1),
    ) else {
      return;
    };
    on_cleanup(move || interval.clear());
  });

  // 开始 / 重新挑战：清掉上一轮作答与回顾态，重置倒计时。
  let start = Callback::new(move |()| {
    answers.set(HashMap::new());
    finished.set(false);
    reviewing.set(false);
    started.set(true);
    deadline.set(now_ms() + i64::from(CHALLENGE_MINUTES) * 60_000);
    remaining.set(i64::from(CHALLENGE_MINUTES) * 60);
  });

  let today_result = move || results.with(|r| r.days.get(&today_sv.get_value()).copied());
  let cur_streak = move || results.with(|r| current_streak(&r.days, &today_sv.get_value()));
  let best_streak = move || results.with(|r| longest_streak(&r.days));
  let mmss = move || {
    let s = remaining.get();
    format!("{:02}:{:02}", s / 60, s % 60)
  };

  let state = DailyState {
    questions,
    answers,
    loading,
    started,
    finished,
    reviewing,
    remaining,
    results,
    bank,
    today: today_sv,
    start,
    submit,
    show_review: Callback::new(move |()| {
      finished.set(false);
      reviewing.set(true);
    }),
    navigate_bank: {
      let nav = navigate.clone();
      Callback::new(move |bank: String| {
        // 题库切换也必须带 `version`：从 `?version=` 进来的人不该因为点一下题库
        // 就静默回落到默认版本（`bank_href` 是全站唯一构造入口）。
        let href = bank_href(
          "/daily-challenge",
          version.get_untracked().as_deref(),
          Bank::from_param(Some(&bank)),
        );
        nav(&href, leptos_router::NavigateOptions::default());
      })
    },
  };

  if modern {
    return view! { <ModernDailyChallenge state=state /> }.into_any();
  }

  view! {
    <div class="min-h-svh animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("learning.daily-challenge")
        subtitle=move || tf("learning.questions-a-day-in", &[&CHALLENGE_COUNT.to_string(), &CHALLENGE_MINUTES.to_string()])
        // 第二行是倒计时 + 交卷：窄屏也不折（答题时随时要能看到还剩多少时间）。
        keep_rows=true
        actions=ViewFn::from(move || {
          view! {
            <ChipGroup
              value=Signal::derive(move || bank.get().as_str().to_string())
              on_change=state.navigate_bank
              aria_label=Signal::derive(move || t("exam.bank-class"))
            >
              {Bank::ALL
                .into_iter()
                .map(|b| {
                  let label = view! { {move || bank_class(b.as_str())} }.into_any();
                  view! { <Chip value=b.as_str().to_string()>{label}</Chip> }
                })
                .collect_view()}
            </ChipGroup>
          }
        })
      >
        // 计时条作为页头第二行一起吸顶：页头高度随宽度与译文长度变化，
        // 单独给计时条写 sticky 偏移会被导航栏或页头标题行盖住。
        {move || {
          (started.get() && !finished.get()).then(|| {
            view! {
              <div class="mx-auto flex max-w-5xl items-center gap-2 px-4 pb-3">
                <div class=crate::kit::card_class_with("flex w-full items-center gap-3 p-3")>
                  <span class="text-xs text-muted-foreground">{move || t("learning.time-left")}</span>
                  <span class="font-mono text-lg tabular-nums">{mmss}</span>
                  <Button
                    variant=Variant::Default
                    size=Size::Sm
                    class="ml-auto"
                    on_click=Callback::new(move |_| submit.run(()))
                  >
                    {move || t("exam.submit")}
                  </Button>
                </div>
              </div>
            }
          })
        }}
      </PageHeader>

      <PageContainer class="space-y-4">
        {move || {
          if loading.get() {
            return view! {
              <div class=crate::kit::card_class_with("px-4 py-6")>
                <crate::components::common::LoadingBlock
                  label=Signal::derive(move || t("learning.loading-today-s-questions"))
                />
              </div>
            }
            .into_any();
          }
          if !started.get() && !finished.get() {
            let done = today_result();
            // 交卷后点「查看题目」：在开始卡片下方铺开逐题回顾（用户作答 + 正确答案 + 解析）。
            // 作答只留在内存里，刷新页面后回到只有开始卡片的状态，所以这里只在本次会话内可用。
            let review = reviewing.get().then(|| {
              let qs = questions.get();
              let total = qs.len();
              let items = qs
                .iter()
                .enumerate()
                .map(|(i, q)| {
                  let sel_key = q.answer_key(i);
                  let selected = Signal::derive(move || answers.with(|a| a.get(&sel_key).cloned().unwrap_or_default()));
                  view! {
                    <div class="space-y-2">
                      <QuestionCard
                        index=i
                        total=total
                        question=q.clone()
                        selected=selected
                        on_change=Callback::new(|_: Vec<String>| {})
                        show_answer=Signal::derive(|| true)
                        read_only=Signal::derive(|| true)
                        reveal_unanswered=true
                        bank=Some(bank.get_untracked())
                      />
                      // 走到这里一定是像素风（现代风在上面提前 return）：解析卡挂在题卡外，
                      // 不传 `explanation`（那个 prop 只服务现代风的卡内结果卡）。
                      <ExplanationCard explanation=q.explanation.clone() />
                    </div>
                  }
                })
                .collect_view();
              view! { <div class="space-y-4">{items}</div> }
            });
            return view! {
              <section class=crate::kit::card_class_with("px-4 py-10 text-center")>
                <div class="text-lg">{move || t("learning.today-s-challenge")}</div>
                <div class="mt-2 text-sm text-muted-foreground">
                  {tf("learning.questions-minute-limit-counts", &[&CHALLENGE_COUNT.to_string(), &CHALLENGE_MINUTES.to_string()])}
                </div>
                {done.map(|r| view! {
                  <div class="mt-3 text-sm text-muted-foreground">
                    {tp(
                      "learning.done-today-correct",
                      r.total as u32,
                      &[&r.correct.to_string(), &r.total.to_string(), &r.percent().to_string()],
                    )}
                  </div>
                })}
                {(cur_streak() > 0).then(|| view! {
                  <div class="mt-2 text-xs text-muted-foreground">
                    {tp("learning.challenge-streak-days-best", cur_streak(), &[&cur_streak().to_string(), &best_streak().to_string()])}
                  </div>
                })}
                <Button
                  variant=Variant::Default
                  size=Size::Default
                  class="mt-5"
                  on_click=start
                >
                  {if done.is_some() { t("learning.try-again") } else { t("learning.start-challenge") }}
                </Button>
              </section>
              {review}
            }.into_any();
          }
          if finished.get() {
            let done = today_result();
            return view! {
              <section class=crate::kit::card_class_with("px-4 py-10 text-center")>
                <div class="text-lg">{move || t("learning.challenge-complete")}</div>
                {done.map(|r| view! {
                  <div class="mt-2 text-sm text-muted-foreground">
                    {tp(
                      "learning.correct-with-percent",
                      r.total as u32,
                      &[&r.correct.to_string(), &r.total.to_string(), &r.percent().to_string()],
                    )}
                  </div>
                })}
                {(cur_streak() > 0).then(|| view! {
                  <div class="mt-2 text-xs text-muted-foreground">
                    {tp("learning.challenge-streak-days-best", cur_streak(), &[&cur_streak().to_string(), &best_streak().to_string()])}
                  </div>
                })}
                <Button
                  variant=Variant::Default
                  size=Size::Default
                  class="mt-5"
                  on_click=Callback::new(move |_| {
                    finished.set(false);
                    reviewing.set(true);
                  })
                >
                  {move || t("learning.view-questions")}
                </Button>
              </section>
            }.into_any();
          }
          // 进行中：题目 + 计时 + 交卷
          let qs = questions.get();
          let total = qs.len();
          let list = qs
            .iter()
            .enumerate()
            .map(|(i, q)| {
              let key = q.answer_key(i);
              let sel_key = key.clone();
              let selected = Signal::derive(move || answers.with(|a| a.get(&sel_key).cloned().unwrap_or_default()));
              let on_change = Callback::new(move |v: Vec<String>| {
                answers.update(|a| {
                  if v.is_empty() { a.remove(&key); } else { a.insert(key.clone(), v); }
                });
              });
              view! {
                <QuestionCard
                  index=i
                  total=total
                  question=q.clone()
                  selected=selected
                  on_change=on_change
                  show_answer=Signal::derive(|| false)
                  bank=Some(bank.get_untracked())
                  explanation=Some(Signal::stored(q.explanation.clone()))
                />
              }
            })
            .collect_view();
          view! {
            <div class="space-y-4">{list}</div>
          }.into_any()
        }}
      </PageContainer>
    </div>
  }
  .into_any()
}
