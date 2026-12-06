use ham_web_core::categories::{TOP_CATEGORIES, sub_category};
use ham_web_core::explanation_index::{ExplanationIndex, banks_for};
use ham_web_core::mistake_book::{
  MASTER_STREAK, MistakeRecord, RecordOutcome, WRONG_CAUSES, cause_stats_of, due_timeline_of,
  interval_buckets_of,
};
use ham_web_core::{Bank, QuestionItem};
use leptos::leptos_dom::helpers::set_interval_with_handle;
use leptos::prelude::*;
use leptos_router::hooks::use_query_map;

use crate::cn::cn;
use crate::components::common::{
  EmptyState, ExplanationCard, LoadMore, NoteEditor, PageContainer, PageHeader,
};
use crate::data;
use crate::pages::browse::PAGE;
use crate::store;
use crate::study;
use crate::ui::intl::decimal;
use crate::ui::{
  Badge, BadgeTone, Button, ButtonLink, Chip, ChipGroup, SelectOption, SimpleSelect, Size, Switch,
  Tooltip, Variant,
};
use crate::util::{download_text, now_ms, set_title};

use super::mistake_card::MistakeCard;
use super::mistake_diagnosis::MistakeDiagnosis;
use crate::i18n::{t, tf, tp};
use crate::icons::IconKind;

/// 进入本页的第一帧先建的错题卡数，以及之后每帧补几张（补到 [`PAGE`] 为止，见 `grow_cap`）。
const FIRST_CARDS: usize = 4;
const CARD_STEP: usize = 6;

/// 题目所属一级分类（用于分类筛选），无分类码时归入「其他」。
pub(super) fn top_of(question: &QuestionItem) -> &'static str {
  question
    .p_code()
    .and_then(sub_category)
    .map_or("其他", |s| s.top)
}

/// 各一级分类的错题数，按 `TOP_CATEGORIES` 的顺序、只列有错题的分类。
///
/// 一遍计数：此前是「每个分类 × 每条错题」各数一遍，页面与诊断面板各做一次 —— 1000 条错题时
/// 光这一项就是两万次分类查找。
pub(super) fn category_counts<'a>(
  records: impl IntoIterator<Item = &'a MistakeRecord>,
) -> Vec<(&'static str, &'static str, usize)> {
  let mut by_key: std::collections::HashMap<&'static str, usize> = std::collections::HashMap::new();
  for m in records {
    *by_key.entry(top_of(&m.question)).or_default() += 1;
  }
  TOP_CATEGORIES
    .iter()
    .filter_map(|c| by_key.get(c.key).map(|&n| (c.key, c.name, n)))
    .collect()
}

/// 把错题导出为纯文本。
fn export_text(records: &[MistakeRecord]) -> String {
  let mut s = String::new();
  for (i, r) in records.iter().enumerate() {
    let j = r.question.j_code().unwrap_or("—");
    s.push_str(&format!("{}. [{}] {}\n", i + 1, j, r.question.question));
    for o in &r.question.options {
      s.push_str(&format!("   {}. {}\n", o.key, o.text));
    }
    s.push_str(&tp(
      "learning.correct-answer-wrong-times",
      r.wrong_count,
      &[
        &r.question.answer_keys.join("、"),
        &r.wrong_count.to_string(),
      ],
    ));
  }
  s
}

/// 记忆巩固条里一段的宽度（百分比）。`total` 为 0 时不显示这一段。
fn mem_width(n: usize, total: usize) -> String {
  if total == 0 {
    "0%".to_owned()
  } else {
    format!("{}%", decimal(n as f64 / total as f64 * 100.0, 2))
  }
}

/// 选项选择态按钮。
fn option_class(selected: bool) -> String {
  cn(&[
    "w-full border px-3 py-2 text-left text-sm transition-colors",
    if selected {
      "border-primary bg-primary/10 text-foreground"
    } else {
      "hover:bg-accent"
    },
  ])
}

#[component]
pub fn MistakesPage() -> impl IntoView {
  set_title("shell.mistakes");
  // 题目卡与分类浏览、收藏集共用 `QuestionRow`，它渲染 `crates/core` 的中文原文（`kt_tracked`），
  // 译文词典要自己挂一次拉取，否则以英文 / 西语直接打开本页时标签停在中文。
  data::use_knowledge_i18n();

  let query = use_query_map();
  let bank = RwSignal::new(
    query
      .with_untracked(|q| q.get("bank"))
      .and_then(|b| b.parse::<Bank>().ok()),
  );
  // 进页面只读一次错题本：每次 `load_book()` 都要把 localStorage 里那串（1000 条约 3 MB）取出来
  // 与缓存比对，此前一次进入读了五次，下面的前瞻 / 巩固度 / 错因都用这一份。
  let book = study::load_book();
  let records = RwSignal::new(book.sorted());
  let refresh = move || records.set(study::load_book().sorted());
  // 题库当前版本的解析索引。错题快照里存的是答错当时的解析，订正后不会自己更新，所以
  // 展示时一律经它取（`data::snapshot_explanation`）—— 只影响显示，快照与存档原样不动。
  // 只拉快照涉及的题库，没有错题就一个都不拉；索引没到之前沿用快照，到了之后卡片只换文字，
  // 整张卡不会因此被重建。
  // 建索引要给两个题库的几千道题逐题算身份，题库已在内存里时这段是同步的：放到首帧画出之后。
  let fresh = RwSignal::new(ExplanationIndex::default());
  let banks = records.with_untracked(|rs| banks_for(rs.iter().map(|r| r.question.id_str())));
  crate::after_paint::after_next_paint(move || data::spawn_explanation_index(banks, fresh));
  let in_bank = move |m: &MistakeRecord| bank.get().is_none_or(|b| m.in_bank(b));
  // 「现在」每分钟刷新一次：页面常开跨午夜后，「今天到期」档位、到期轴与按日筛选
  // 不会停在打开页面那天（此前是挂载时快照）。到期柱的日期标签也随它翻页。
  let now = RwSignal::new(now_ms());
  if let Ok(handle) = set_interval_with_handle(
    move || now.set(now_ms()),
    std::time::Duration::from_secs(60),
  ) {
    on_cleanup(move || handle.clear());
  }
  let due_count = Memo::new(move |_| {
    records.with(|r| {
      r.iter()
        .filter(|m| m.is_due(now.get()) && in_bank(m))
        .count()
    })
  });
  let bank_count = Memo::new(move |_| records.with(|r| r.iter().filter(|m| in_bank(m)).count()));

  // 重练会话：开始时固定题目列表，作答结果实时写入错题本。
  let session = RwSignal::new(Vec::<MistakeRecord>::new());
  let practicing = RwSignal::new(false);
  let finished = RwSignal::new(false);
  let current = RwSignal::new(0usize);
  let selected = RwSignal::new(Vec::<String>::new());
  let feedback = RwSignal::new(None::<RecordOutcome>);
  let correct = RwSignal::new(0usize);
  let wrong = RwSignal::new(0usize);
  let mastered = RwSignal::new(0usize);
  let filter = RwSignal::new(String::new());
  let confirm_clear = RwSignal::new(false);
  // 闪卡模式：看题 → 自评会 / 不会，复用错题本的 SRS 进度。
  let carding = RwSignal::new(false);
  let card_revealed = RwSignal::new(false);
  let card_known = RwSignal::new(0usize);
  let card_unknown = RwSignal::new(0usize);

  // 复习排程筛选：只看待复习 / 按到期日（0 = 今天及逾期）、按知识点（P 码）。
  let due_only = RwSignal::new(false);
  let due_day = RwSignal::new(None::<usize>);
  let topic = RwSignal::new(None::<&'static str>);
  // 「一级分类 + 题库 + 待复习 + 到期日 + 知识点」筛选的唯一谓词：重练入口（untracked 读）与
  // 列表（tracked 读）共用，几处口径不会各改各的。
  let matches = |m: &MistakeRecord,
                 f: &str,
                 b: Option<Bank>,
                 only_due: bool,
                 day: Option<usize>,
                 tp: Option<&str>,
                 now: i64| {
    (f.is_empty() || top_of(&m.question) == f)
      && b.is_none_or(|b| m.in_bank(b))
      && (!only_due || m.is_due(now))
      && day.is_none_or(|d| ham_web_core::mistake_book::due_index(m.due_ms, now) == d)
      && tp.is_none_or(|code| m.question.p_code() == Some(code))
  };
  let filtered = move || {
    let (f, b) = (filter.get_untracked(), bank.get_untracked());
    let (only, day, tp) = (
      due_only.get_untracked(),
      due_day.get_untracked(),
      topic.get_untracked(),
    );
    records
      .get_untracked()
      .into_iter()
      .filter(|m| matches(m, &f, b, only, day, tp, now.get_untracked()))
      .collect::<Vec<_>>()
  };

  // 列表区：题目卡带完整解析，一次铺开几百张会很重，与收藏集一样分页（`PAGE` 条一档）。
  // 收藏快照给每张卡的收藏开关用，切换由卡片就地改它。
  let bookmarks = store::use_bookmark_snapshot();
  let list_key = Memo::new(move |_| {
    (
      filter.get(),
      bank.get(),
      due_only.get(),
      due_day.get(),
      topic.get(),
    )
  });
  // 筛选变了要回到第一页：在写筛选的地方（`set_filter` / `set_bank`）同步重置，而不是挂 `Effect`
  // 事后补 —— `Effect` 要等渲染之后才跑，会先按旧的条数铺一遍再裁掉。
  // 筛选只能经这两个函数写，别处不要直接 `filter.set` / `bank.set`。
  let visible = RwSignal::new(PAGE);
  // 每张卡带完整题目、解析与错因自评，一次建 40 张是这页进入时最重的一块（建卡 + 随后的样式 / 布局）：
  // 第一帧只建前几张（手机一屏放得下一两张），之后每画完一帧补一小批，补满后撤掉上限。
  let card_cap = RwSignal::new(FIRST_CARDS);
  // 错题本是同步读出的，不必等数据；本来就空的话几帧内就收工。
  crate::after_paint::grow_cap(card_cap, CARD_STEP, move || visible.get_untracked());
  let set_filter = move |v: String| {
    filter.set(v);
    crate::debounced::set_if_changed(visible, PAGE);
  };
  let set_bank = move |v: Option<Bank>| {
    bank.set(v);
    crate::debounced::set_if_changed(visible, PAGE);
  };
  let set_due_only = move |v: bool| {
    due_only.set(v);
    crate::debounced::set_if_changed(visible, PAGE);
  };
  let set_due_day = move |v: Option<usize>| {
    due_day.set(v);
    crate::debounced::set_if_changed(visible, PAGE);
  };
  let set_topic = move |v: Option<&'static str>| {
    topic.set(v);
    crate::debounced::set_if_changed(visible, PAGE);
  };
  let list_total = Memo::new(move |_| {
    let (f, b, only, day, tp) = list_key.get();
    let now = now.get();
    records.with(|rs| {
      rs.iter()
        .filter(|m| matches(m, &f, b, only, day, tp, now))
        .count()
    })
  });
  let page_items = move || {
    let (f, b, only, day, tp) = list_key.get();
    let n = visible.get().min(card_cap.get());
    // `now` 每分钟一跳：按日筛选的列表会跟着重算，`<For>` 按题键控，只有真正变动的卡被换掉。
    let now = now.get();
    records.with(|rs| {
      rs.iter()
        .filter(|m| matches(m, &f, b, only, day, tp, now))
        .take(n)
        .cloned()
        .collect::<Vec<MistakeRecord>>()
    })
  };

  // 筛到 0 条时的空态：有错题、只是被筛光了，必须给一个「清除筛选」的出口，
  // 否则列表区一片空白，只剩计数行里的「0 / N」。
  let clear_filters = move || {
    filter.set(String::new());
    bank.set(None);
    due_only.set(false);
    due_day.set(None);
    topic.set(None);
    crate::debounced::set_if_changed(visible, PAGE);
  };
  let filtered_empty = move || {
    (list_total.get() == 0).then(|| {
      view! {
        <EmptyState
          plain=true
          title=Signal::derive(move || t("exam.mistakes-filter-empty"))
          description=Signal::derive(move || t("exam.mistakes-filter-empty-hint"))
          actions=ViewFn::from(move || {
            view! {
              <Button
                variant=Variant::Secondary
                size=Size::Sm
                on_click=Callback::new(move |_| clear_filters())
              >
                {move || t("exam.mistakes-filter-clear")}
              </Button>
            }
          })
        />
      }
    })
  };

  let start_with = move |list: Vec<MistakeRecord>| {
    if list.is_empty() {
      return;
    }
    session.set(list);
    practicing.set(true);
    finished.set(false);
    current.set(0);
    selected.set(Vec::new());
    feedback.set(None);
    correct.set(0);
    wrong.set(0);
    mastered.set(0);
    crate::study::note_question_start();
  };
  let start_due = move || {
    let now = now_ms();
    let mut list: Vec<MistakeRecord> = filtered().into_iter().filter(|m| m.is_due(now)).collect();
    list.sort_by_key(|m| m.due_ms);
    start_with(list);
  };
  let start_all = move || start_with(filtered());

  let start_cards = move || {
    let list: Vec<MistakeRecord> = filtered();
    if list.is_empty() {
      return;
    }
    session.set(list);
    carding.set(true);
    current.set(0);
    card_revealed.set(false);
    card_known.set(0);
    card_unknown.set(0);
    crate::study::note_question_start();
  };

  let card_advance = move || {
    let total = session.with_untracked(Vec::len);
    if current.get_untracked() + 1 >= total {
      carding.set(false);
      refresh();
    } else {
      current.update(|c| *c += 1);
      card_revealed.set(false);
      crate::study::note_question_start();
    }
  };
  let card_mark = move |ok: bool| {
    let Some(m) = session.with_untracked(|s| s.get(current.get_untracked()).cloned()) else {
      return;
    };
    crate::study::record_self_assess(&m.question, ok);
    if ok {
      card_known.update(|c| *c += 1);
    } else {
      card_unknown.update(|c| *c += 1);
    }
    card_advance();
  };

  if query.with_untracked(|q| q.get("review").is_some()) {
    start_due();
  }

  let toggle = move |key: String| {
    let Some(m) = session.with_untracked(|s| s.get(current.get_untracked()).cloned()) else {
      return;
    };
    if m.question.is_multiple() {
      selected.update(|s| {
        if let Some(pos) = s.iter().position(|k| *k == key) {
          s.remove(pos);
        } else {
          s.push(key);
        }
      });
    } else {
      selected.set(vec![key]);
    }
  };

  let submit = move || {
    let Some(m) = session.with_untracked(|s| s.get(current.get_untracked()).cloned()) else {
      return;
    };
    let sel = selected.get_untracked();
    let Some(outcome) = study::record_answer(&m.question, &sel) else {
      return;
    };
    match outcome {
      RecordOutcome::Wrong => wrong.update(|c| *c += 1),
      RecordOutcome::Mastered => {
        correct.update(|c| *c += 1);
        mastered.update(|c| *c += 1);
      }
      RecordOutcome::Progressed { .. } | RecordOutcome::Correct => correct.update(|c| *c += 1),
    }
    feedback.set(Some(outcome));
  };

  let next = move || {
    let total = session.with_untracked(Vec::len);
    if current.get_untracked() + 1 >= total {
      finished.set(true);
      practicing.set(false);
      refresh();
    } else {
      current.update(|c| *c += 1);
      selected.set(Vec::new());
      feedback.set(None);
      crate::study::note_question_start();
    }
  };

  let exit = move || {
    practicing.set(false);
    finished.set(false);
    refresh();
  };

  let export = move || {
    download_text("mistakes.txt", &export_text(&filtered()), "text/plain");
  };

  // 移出错题本会让它不再参与复习排程，且没有撤销入口：先问一句。
  let remove = Callback::new(move |key: String| {
    crate::ui::confirm(
      t("learning.remove-mistake-confirm"),
      t("learning.remove-mistake-hint"),
      t("learning.remove"),
      crate::ui::ConfirmTone::Danger,
      Callback::new(move |_| {
        study::remove_mistake(&key);
        refresh();
        crate::ui::push_success(t("learning.mistake-removed"));
      }),
    );
  });

  // 「有没有错题」用 Memo 收窄：外层视图闭包若直接读 `records`，每次移出 / 刷新都会重跑整块、
  // 重建全部卡片，`<For>` 的键控就白做了。Memo 只在空 ↔ 非空翻转时才通知。
  let has_records = Memo::new(move |_| records.with(|r| !r.is_empty()));
  let idle = move || !practicing.get() && !finished.get() && has_records.get();

  // 未来 7 天待复习（索引 0 = 今天及逾期）、记忆巩固度分布、错因分布：都从 `records` 派生。
  // 此前这几项在进页面时按 `book` 快照算一次，移出错题 / 重练结束后 `records` 已刷新，
  // 它们却停在旧值，与同一页里随 `records` 变化的「薄弱分类」「热力」互相矛盾。
  // 用 `Memo` 收窄：只有结果真的变了才通知下游。
  let due_values = Memo::new(move |_| records.with(|rs| due_timeline_of(rs, now.get(), 7)));
  let due_max = Memo::new(move |_| {
    due_values
      .with(|v| v.iter().copied().max().unwrap_or(0))
      .max(1)
  });
  let due_total = Memo::new(move |_| due_values.with(|v| v.iter().sum::<usize>()));
  let mastery = Memo::new(move |_| records.with(|rs| interval_buckets_of(rs)));
  let cause_counts = Memo::new(move |_| records.with(|rs| cause_stats_of(rs)));

  // 会话视图（闪卡 / 重练 / 完成）与空态：两套皮肤共用，内容本身是桥接卡片。
  let in_session = move || carding.get() || practicing.get() || finished.get();
  let session_view = move || {
    if carding.get() {
      // 闪卡视图：看题 → 显示答案 → 自评会 / 不会
      let Some(m) = session.with_untracked(|s| s.get(current.get()).cloned()) else {
        return view! { <div></div> }.into_any();
      };
      let total = session.with_untracked(Vec::len);
      let q = m.question.clone();
      view! {
              <div class=crate::kit::card_pad_class()>
                <div class="mb-3 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{move || tf("exam.question", &[&(current.get() + 1).to_string(), &total.to_string()])}</span>
                  <span>
                    {move || t("learning.know")} <span class="text-win-text">{card_known.get()}</span>
                    " · " {move || t("learning.don-t-know")} <span class="text-hp-text">{card_unknown.get()}</span>
                  </span>
                </div>
                <p class="whitespace-pre-line text-base leading-relaxed">{q.question.clone()}</p>
                {q.image().map(|src| view! { <img src=src.to_owned() alt=move || t("exam.question-image") class="max-h-64 border" /> })}
                {move || {
                  if card_revealed.get() {
                    view! {
                      <div class="mt-4 space-y-1 border-t pt-3">
                        {q.options.iter().map(|o| {
                          let correct = q.answer_keys.contains(&o.key);
                          view! {
                            <div class=format!(
                              "text-sm {}",
                              if correct { "text-win-text" } else { "text-muted-foreground" },
                            )>
                              <span class="font-mono">{o.key.clone()}</span> "　" {o.text.clone()}
                            </div>
                          }
                        }).collect_view()}
                      </div>
                      // 揭晓答案后才出现，避免提前泄题；切到下一张卡时整块重建，自动恢复折叠。
                      <div class="mt-3">
                        <ExplanationCard explanation=data::snapshot_explanation(fresh.read_only(), q.clone()) />
                      </div>
                    }
                    .into_any()
                  } else {
                    view! { <div class="mt-4 text-xs text-muted-foreground">{move || t("learning.think-of-the-answer")}</div> }
                      .into_any()
                  }
                }}
                <div class="mt-5 flex items-center gap-2">
                  {move || {
                    if card_revealed.get() {
                      view! {
                        <Button
                          variant=Variant::Default
                          size=Size::Default
                          on_click=Callback::new(move |_| card_mark(true))
                        >
                          {move || t("learning.know-it")}
                        </Button>
                        <Button
                          variant=Variant::Outline
                          size=Size::Default
                          on_click=Callback::new(move |_| card_mark(false))
                        >
                          {move || t("learning.don-t-know-mark")}
                        </Button>
                      }
                      .into_any()
                    } else {
                      view! {
                        <Button
                          variant=Variant::Default
                          size=Size::Default
                          on_click=Callback::new(move |_| card_revealed.set(true))
                        >
                          {move || t("learning.show-answer")}
                        </Button>
                        <Button
                          variant=Variant::Ghost
                          size=Size::Default
                          class="ml-auto text-muted-foreground"
                          on_click=Callback::new(move |_| {
                                                    carding.set(false);
                                                    refresh();
                                                  })
                        >
                          {move || t("learning.end")}
                        </Button>
                      }
                      .into_any()
                    }
                  }}
                </div>
              </div>
            }
            .into_any()
    } else if practicing.get() {
      // 重练视图
      let Some(m) = session.with_untracked(|s| s.get(current.get()).cloned()) else {
        return view! { <div></div> }.into_any();
      };
      let total = session.with_untracked(Vec::len);
      let answer = m.question.answer_keys.join("、");
      let expl = m.question.clone();
      let mk = m.key.clone();
      let wrong_cause = RwSignal::new(None::<String>);
      // 笔记以 stable_id 为键，与练习 / 收藏页共用同一份数据。
      let m_note = m.question.clone();
      let note_id = Signal::derive(move || m_note.stable_id().unwrap_or_default());
      view! {
              <div class=crate::kit::card_class_with("space-y-4 p-4")>
                <div class="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{move || tf("exam.question", &[&(current.get() + 1).to_string(), &total.to_string()])}</span>
                  <span>
                    {move || t("exam.correct-label")} <span class="text-win-text">{correct.get()}</span>
                    "　" {move || t("exam.wrong-label")} <span class="text-hp-text">{wrong.get()}</span>
                  </span>
                </div>
                <p class="whitespace-pre-line text-sm leading-snug">{m.question.question.clone()}</p>
                {m.question.image().map(|src| view! { <img src=src.to_owned() alt=move || t("exam.question-image") class="max-h-64 border" /> })}
                <div class="space-y-2">
                  {m.question.options.iter().map(|o| {
                    let key = o.key.clone();
                    let class_key = key.clone();
                    let pressed_key = key.clone();
                    let text = o.text.clone();
                    view! {
                      <button
                        type="button"
                        aria-pressed=move || selected.get().contains(&pressed_key).to_string()
                        disabled=move || feedback.get().is_some()
                        on:click=move |_| toggle(key.clone())
                        class=move || option_class(selected.get().contains(&class_key))
                      >
                        <span class="font-mono">{o.key.clone()}</span> "　" {text}
                      </button>
                    }
                  }).collect_view()}
                </div>
                <div class="flex items-center gap-2">
                  <Button
                    variant=Variant::Default
                    size=Size::Default
                    disabled=Signal::derive(move || feedback.get().is_some() || selected.get().is_empty())
                    on_click=Callback::new(move |_| submit())
                  >
                    {move || t("learning.submit")}
                  </Button>
                  <Button
                    variant=Variant::Outline
                    size=Size::Default
                    disabled=Signal::derive(move || feedback.get().is_none())
                    on_click=Callback::new(move |_| next())
                  >
                    {move || t("exam.next")}
                  </Button>
                  <Button
                    variant=Variant::Ghost
                    size=Size::Default
                    class="ml-auto text-muted-foreground"
                    on_click=Callback::new(move |_| exit())
                  >
                    {move || t("learning.end")}
                  </Button>
                </div>
                <div class="min-h-5 text-sm">
                  {move || {
                    // ChipGroup 的回调按值消耗 key，每次重渲染都要一份新的（外层闭包需保持 Fn）。
                    let mk = mk.clone();
                    feedback.get().map(|outcome| match outcome {
                      RecordOutcome::Wrong => view! {
                        <div class="space-y-2">
                          <span class="text-hp-text">
                            {move || t("exam.correct-answer-prefix")} <span class="font-mono">{answer.clone()}</span>
                            <span class="ml-2 text-xs font-normal text-muted-foreground">{move || t("learning.the-correct-in-a")}</span>
                          </span>
                          <div class="flex flex-wrap items-center gap-1.5">
                            <span class="text-xs text-muted-foreground">{move || t("exam.why-did-you-get")}</span>
                            <ChipGroup
                              value=Signal::derive(move || wrong_cause.get().unwrap_or_default())
                              on_change=Callback::new(move |v: String| {
                                if let Some(&(ck, _)) = WRONG_CAUSES.iter().find(|(k, _)| *k == v) {
                                  wrong_cause.set(Some(ck.to_owned()));
                                  crate::study::set_mistake_cause(&mk, ck);
                                }
                              })
                              aria_label=Signal::derive(move || t("exam.why-did-you-get"))
                            >
                              {WRONG_CAUSES
                                .iter()
                                .map(|&(ck, cn)| {
                                  let label = view! { {move || t(cn)} }.into_any();
                                  view! { <Chip value=ck.to_owned()>{label}</Chip> }
                                })
                                .collect_view()}
                            </ChipGroup>
                          </div>
                        </div>
                      }.into_any(),
                      RecordOutcome::Mastered => view! {
                        <span class="text-win-text">{move || t("learning.correct-mastered-removed-from")}</span>
                      }.into_any(),
                      RecordOutcome::Progressed { streak, target, next_days } => view! {
                        <span class="text-win-text">
                          {tp("learning.correct-in-a-row", u32::from(next_days), &[&streak.to_string(), &target.to_string(), &next_days.to_string()])}
                        </span>
                      }.into_any(),
                      RecordOutcome::Correct => view! {
                        <span class="text-win-text">{move || t("learning.correct")}</span>
                      }.into_any(),
                    })
                  }}
                </div>
                {move || feedback.get().is_some().then(|| view! { <ExplanationCard explanation=data::snapshot_explanation(fresh.read_only(), expl.clone()) /> })}
                // 答完看到解析后正好是记笔记的时机：把易错点写下来，下次复习时一起出现。
                {move || {
                  feedback.get().is_some().then(|| {
                    view! { <NoteEditor question_id=note_id /> }
                  })
                }}
              </div>
            }
            .into_any()
    } else {
      view! {
              <div class=crate::kit::card_class_with("px-4 py-10 text-center")>
                <div class="text-lg">{move || t("learning.retry-complete")}</div>
                <div class="mt-2 text-sm text-muted-foreground">
                  {move || t("exam.correct-label")} " " <span class="text-win-text">{correct.get()}</span>
                  "　" {move || t("exam.wrong-label")} " " <span class="text-hp-text">{wrong.get()}</span>
                  "　" {move || t("learning.mastered")} " " <span class="text-foreground">{mastered.get()}</span>
                </div>
                <Button
                  variant=Variant::Default
                  size=Size::Default
                  class="mt-5"
                  on_click=Callback::new(move |_| exit())
                >
                  {move || t("learning.back-to-list")}
                </Button>
              </div>
            }
            .into_any()
    }
  };
  let empty_view = move || {
    view! {
      <EmptyState
        icon=IconKind::BookMarked
        title=Signal::derive(move || t("learning.no-mistakes-yet"))
        description=Signal::derive(move || t("learning.after-answering-in-practice"))
        action_text=Signal::derive(move || t("exam.practice"))
        action_href="/practice".to_owned()
      />
    }
    .into_any()
  };

  // 现代风的页头与面板数据。
  let modern = crate::kit::is_modern_at_mount();
  let count_text = move || match bank.get() {
    Some(b) => tp(
      "learning.class-mistakes-total",
      records.with(Vec::len) as u32,
      &[
        &b.to_string(),
        &bank_count.get().to_string(),
        &records.with(Vec::len).to_string(),
      ],
    ),
    None => tp(
      "learning.mistakes-total",
      records.with(Vec::len),
      &[&records.with(Vec::len).to_string()],
    ),
  };
  // 分类计数（随题库筛选变化）：胶囊与「薄弱分类」行共用这一份。
  let cat_counts = Memo::new(move |_| {
    let b = bank.get();
    records.with(|rs| category_counts(rs.iter().filter(|m| b.is_none_or(|b| m.in_bank(b)))))
  });
  let cat_chips = move || {
    view! {
      <ChipGroup
        value=Signal::derive(move || filter.get())
        on_change=Callback::new(move |v: String| set_filter(v))
        aria_label=Signal::derive(move || t("learning.all-categories"))
      >
        <Chip value="">{move || t("exam.all")}</Chip>
        // 只列有错题的分类（与设计板一致），但当前选中的分类即使清零也留着 —— 否则它会在
        // 移走最后一条错题时凭空消失，筛选却还作用着。
        // 计数在**闭包里**读：这段直接写在页面上会在建视图时读一遍 `records` 派生的 Memo，
        // 移出一道错题就整块重算，`<For>` 的键控也就白做了。
        {move || {
          let counts = cat_counts.get();
          let selected = filter.get();
          TOP_CATEGORIES
            .iter()
            .filter_map(|c| {
              let key = c.key;
              let name = c.name;
              let n = counts
                .iter()
                .find(|(k, _, _)| *k == key)
                .map_or(0, |(_, _, n)| *n);
              (n > 0 || selected == key)
                .then(|| {
                  view! {
                    <Chip value=key count=Signal::stored(n) sm=true>
                      {move || t(name)}
                    </Chip>
                  }
                })
            })
            .collect_view()
        }}
      </ChipGroup>
    }
  };
  // 题库胶囊：A / B / C，再点一次已选中的那颗即取消（设计板里没有「全部题库」这一枚，
  // 「全部」留给分类组，页面上不会有同名单选）。
  let bank_chips = move || {
    view! {
      <ChipGroup
        value=Signal::derive(move || bank.get().map_or(String::new(), |b| b.as_str().to_owned()))
        on_change=Callback::new(move |v: String| {
          let cur = bank.get_untracked().map_or(String::new(), |b| b.as_str().to_owned());
          set_bank(if v.is_empty() || v == cur {
            None
          } else {
            Some(Bank::from_param(Some(&v)))
          });
        })
        aria_label=Signal::derive(move || t("exam.bank"))
      >
        {Bank::ALL
          .into_iter()
          .map(|b| {
            let label = view! { {move || tf("learning.class", &[&b.to_string()])} }.into_any();
            view! {
              <Chip value=b.as_str().to_owned() sm=true allow_deselect=true>
                {label}
              </Chip>
            }
          })
          .collect_view()}
      </ChipGroup>
    }
  };
  // 薄弱分类行（可点筛列表；再点一次取消）。`Memo`：行集合只在计数 / 选中 / 语言变了才重算，
  // `ModernDistRows` 每行读它，不会因为别处读取而重复构造。
  let weak_rows = Memo::new(move |_| {
    let active = filter.get();
    let mut counts = cat_counts.get();
    counts.sort_by_key(|(_, _, n)| std::cmp::Reverse(*n));
    counts
      .into_iter()
      .map(|(key, name, n)| crate::kit_modern::DistRow {
        key: key.to_owned(),
        name: crate::data::core_text_tracked(name),
        count: n,
        color: None,
        active: active == key,
      })
      .collect::<Vec<_>>()
  });
  let on_weak_select = Callback::new(move |key: String| {
    set_filter(if filter.get_untracked() == key {
      String::new()
    } else {
      key
    });
  });
  // 归因热力是**二维矩阵**（设计板「域 × 知识点」）：列 = 错题最多的前 6 个知识点
  // （跨域共用，表头一行），行 = 涉及这些知识点的域；格 = 该域下该知识点的错题数。
  // 知识点本身挂在唯一一个一级分类下，所以每一行只有属于它的那几列有值，其余格留空底。
  let heat = Signal::derive(move || {
    records.with(|rs| {
      let cols = ham_web_core::mistake_book::topics_of(rs)
        .into_iter()
        .take(6)
        .map(|t| (t.name, t.code, t.top))
        .collect::<Vec<_>>();
      if cols.is_empty() {
        return (
          Vec::<(&'static str, &'static str, &'static str)>::new(),
          Vec::<(&'static str, Vec<Option<usize>>)>::new(),
        );
      }
      let rows = ham_web_core::mistake_book::domains_of(rs)
        .into_iter()
        .filter(|d| cols.iter().any(|(_, _, top)| *top == d.top))
        .map(|d| {
          let name = ham_web_core::categories::top_category(d.top).map_or(d.top, |c| c.name);
          let cells = cols
            .iter()
            .map(|(_, code, top)| {
              (*top == d.top).then(|| {
                d.topics
                  .iter()
                  .find(|t| t.code == *code)
                  .map_or(0, |t| t.mistakes)
              })
            })
            .collect::<Vec<_>>();
          (name, cells)
        })
        .collect::<Vec<_>>();
      (cols, rows)
    })
  });
  let heat_max = Memo::new(move |_| {
    heat
      .with(|(_, rows)| {
        rows
          .iter()
          .flat_map(|(_, cells)| cells.iter().flatten().copied())
          .max()
      })
      .unwrap_or(0)
      .max(1)
  });

  // 列表主体：会话 / 空态 / 面板。现代风是三面板结构（设计板 `/mistakes`），像素风沿用旧版。
  let content = move || {
    if in_session() {
      return session_view();
    }
    if !has_records.get() {
      return empty_view();
    }
    if !modern {
      return view! {
              <MistakeDiagnosis />
              {move || {
                let timeline = due_values.get();
                let max = due_max.get();
                let review_total = due_total.get();
                  (review_total > 0).then(|| {
                    view! {
                      <div class=crate::kit::card_pad_class()>
                        <div class="mb-2 flex items-center justify-between">
                          <h3 class="text-sm">{move || t("exam.review-forecast")}</h3>
                          <span class="text-xs text-muted-foreground">
                            {tp("exam.questions-due-for-review", review_total, &[&review_total.to_string()])}
                          </span>
                        </div>
                        <div class="flex h-24 items-end gap-1.5">
                          {timeline
                            .iter()
                            .enumerate()
                            .map(|(i, n)| {
                              let h = if *n == 0 {
                                0.0
                              } else {
                                (*n as f64 / max as f64 * 100.0).max(8.0)
                              };
                              let label = match i {
                                0 => t("exam.today"),
                                1 => t("exam.tomorrow"),
                                2 => t("exam.day-after"),
                                _ => tp("exam.in-days", i, &[&i.to_string()]),
                              };
                              let bar_class = if *n > 0 {
                                "w-full bg-primary/70"
                              } else {
                                "w-full bg-muted"
                              };
                              let tip = tp("exam.category-questions", *n, &[&label, &n.to_string()]);
                              view! {
                                // 列撑满 96px（`h-full`）：柱的百分比高度要有一个**确定高度**的
                                // 包含块。原先列高由内容撑开，`height: {h}%` 相对 auto 高度解析不出来，
                                // 柱塌成几像素、标签被 flex 压掉一半 —— 就是「今天」被遮挡的样子。
                                <Tooltip class="h-full min-w-0 flex-1" label=tip.clone()>
                                  <div
                                    class="flex h-full w-full flex-col items-center gap-1 outline-none focus-visible:outline-2 focus-visible:outline-dashed focus-visible:outline-ring"
                                    tabindex="0"
                                    role="img"
                                    aria-label=tip
                                  >
                                    // 轨道吃满「容器高 − 标签行高」，柱再按比例填充轨道。
                                    <div class="flex w-full min-h-0 flex-1 items-end">
                                      <div class=format!("{bar_class} w-full") style=format!("height: {h}%")></div>
                                    </div>
                                    <span class="w-full shrink-0 truncate text-center text-xs text-muted-foreground">{label}</span>
                                  </div>
                                </Tooltip>
                              }
                            })
                            .collect_view()}
                        </div>
                      </div>
                    }
                  })
              }}
              {move || {
                let mastery = mastery.get();
                  let total = mastery.total();
                  (total > 0).then(|| {
                    let pct = |n: usize| -> String {
                      format!("{}%", decimal(n as f64 / total as f64 * 100.0, 2))
                    };
                    let dot = |color: &'static str| {
                      view! { <span class=format!("inline-block h-2 w-2 {color}")></span> }
                    };
                    view! {
                      <div class=crate::kit::card_pad_class()>
                        <div class="mb-2 flex items-center justify-between">
                          <h3 class="text-sm">{move || t("learning.memory-consolidation")}</h3>
                          <span class="text-xs text-muted-foreground">
                            {move || t("learning.correct-answers-stretch-the")}
                          </span>
                        </div>
                        <div class="flex h-3 w-full overflow-hidden bg-muted">
                          <div class="bg-destructive/60" style=format!("width: {}", pct(mastery.learning))></div>
                          <div class="bg-gold/70" style=format!("width: {}", pct(mastery.short))></div>
                          <div class="bg-xp/70" style=format!("width: {}", pct(mastery.medium))></div>
                          <div class="bg-win/70" style=format!("width: {}", pct(mastery.mature))></div>
                        </div>
                        <div class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span class="inline-flex items-center gap-1">
                            {dot("bg-destructive/60")}
                            {tf("learning.learning", &[&mastery.learning.to_string()])}
                          </span>
                          <span class="inline-flex items-center gap-1">
                            {dot("bg-gold/70")}
                            {tf("learning.1-6-days", &[&mastery.short.to_string()])}
                          </span>
                          <span class="inline-flex items-center gap-1">
                            {dot("bg-xp/70")}
                            {tf("learning.7-20-days", &[&mastery.medium.to_string()])}
                          </span>
                          <span class="inline-flex items-center gap-1">
                            {dot("bg-win/70")}
                            {tf("learning.21-days", &[&mastery.mature.to_string()])}
                          </span>
                        </div>
                      </div>
                    }
                  })
              }}
              {move || {
                if !filter.get().is_empty() {
                  return view! { <div></div> }.into_any();
                }
                let mut counts = records.with(|all| category_counts(all.iter().filter(|m| in_bank(m))));
                counts.sort_by_key(|(_, _, n)| std::cmp::Reverse(*n));
                if counts.is_empty() {
                  return view! { <div></div> }.into_any();
                }
                view! {
                  <div class=crate::kit::card_pad_class()>
                    <h3 class="mb-2 text-sm">{move || t("learning.weak-categories")}</h3>
                    <div class="flex flex-wrap gap-1.5">
                      {counts
                        .into_iter()
                        .map(|(key, name, n)| {
                          // 分类名是 `crates/core` 的中文常量，两种展示都要走 `t` 反查；
                          // tooltip 用 `Signal` 传，切语言时才不会被冻在旧译文里。
                          let tip = Signal::derive(move || tf("learning.show-only-mistakes", &[&t(name)]));
                          view! {
                            <Tooltip label=tip>
                              <button
                                type="button"
                                class="whitespace-nowrap border px-3 py-1 text-xs transition-colors hover:bg-accent"
                                on:click=move |_| set_filter(key.to_owned())
                              >
                                {move || t(name)} " " <span class="tabular-nums">{n}</span>
                              </button>
                            </Tooltip>
                          }
                        })
                        .collect_view()}
                    </div>
                  </div>
                }
                .into_any()
              }}

              {move || {
                let cause_counts = cause_counts.get();
                let has_cause = cause_counts.iter().any(|(_, _, n)| *n > 0);
                  has_cause.then(|| {
                    view! {
                      <div class=crate::kit::card_pad_class()>
                        <h3 class="mb-2 text-sm">{move || t("exam.mistake-causes")}</h3>
                        <div class="flex flex-wrap gap-1.5">
                          {cause_counts
                            .iter()
                            .filter(|(_, _, n)| *n > 0)
                            .map(|&(_, name, n)| {
                              view! {
                                <span class="whitespace-nowrap border px-3 py-1 text-xs">
                                  {move || t(name)} " " <span class="tabular-nums">{n}</span>
                                </span>
                              }
                            })
                            .collect_view()}
                        </div>
                      </div>
                    }
                  })
              }}

              <div class="flex flex-wrap items-center gap-2">
                {{
                  let category_options: Vec<SelectOption> = TOP_CATEGORIES
                    .iter()
                    .map(|c| {
                      let name = c.name;
                      SelectOption::new(c.key, Signal::derive(move || t(name)))
                    })
                    .collect();
                  view! {
                    <SimpleSelect
                      value=filter
                      on_change=Callback::new(move |v: String| set_filter(v))
                      options=category_options
                      placeholder=Signal::derive(move || t("learning.all-categories"))
                      aria_label=Signal::derive(move || t("learning.all-categories"))
                      class="w-full sm:w-48"
                    />
                  }
                }}
                <ChipGroup
                  value=Signal::derive(move || bank.get().map_or(String::new(), |b| b.as_str().to_owned()))
                  on_change=Callback::new(move |v: String| {
                    set_bank(if v.is_empty() { None } else { Some(Bank::from_param(Some(&v))) });
                  })
                  aria_label=Signal::derive(move || t("exam.bank"))
                >
                  {std::iter::once(None)
                    .chain(Bank::ALL.into_iter().map(Some))
                    .map(|b| {
                      let label = view! {
                        {move || b.map_or_else(|| t("exam.all"), |b| tf("learning.class", &[&b.to_string()]))}
                      }
                        .into_any();
                      view! { <Chip value=b.map_or(String::new(), |b| b.as_str().to_owned())>{label}</Chip> }
                    })
                    .collect_view()}
                </ChipGroup>
              </div>
              // 列表交给 `<For>` 按错题 key 键控：翻页 / 切筛选只增删真正变化的卡片，
              // 已有的卡不重建（否则别的卡里刚点的错因标注会跟着退回存档前的样子）。
              // 前提：列表挂载期间 `records` 只经 `remove` / 清空 / 退出重练后的 `refresh` 改变，
              // 卡内展示的次数、间隔、到期是挂载时的快照；若新增别的刷新来源（如跨标签页同步），
              // 要么让 key 带上这些字段，要么让卡片读 `records` 里的最新值。
              {filtered_empty}
              <For
                each=page_items
                key=|m| m.key.clone()
                children=move |m| {
                  view! {
                    <MistakeCard
                      record=m
                      now_ms=now_ms()
                      fresh=fresh.read_only()
                      bookmarks=bookmarks
                      on_remove=remove
                    />
                  }
                }
              />
              <LoadMore visible=visible total=list_total step=PAGE class="w-full" />
      }
      .into_any();
    }
    view! {
      // ---------- 筛选 / FILTER ----------
      <section class="md-panel md-panel-flush">
        <div class="md-section-title">
          <h2 class="min-w-0">{move || t("exam.browse-filter-panel")}</h2>
          <span class="md-card-meta md-label">{move || t("exam.mistakes-filter-kicker")}</span>
        </div>
        <div class="flex flex-col gap-2.5 p-3.5">
          <div class="flex flex-wrap items-center gap-2.5">
            {cat_chips()}
            <span class="md-label">{move || t("exam.bank")}</span>
            {bank_chips()}
            <div class="flex flex-wrap items-center gap-2">
              <span class="md-label">{move || t("exam.due-all")}</span>
              <Switch
                checked=Signal::derive(move || due_only.get())
                on_change=Callback::new(move |v: bool| set_due_only(v))
                aria_label=Signal::derive(move || {
                    format!("{} / {}", t("exam.due-all"), t("exam.due-only"))
                })
              />
              <span class="md-label">{move || t("exam.due-only")}</span>
            </div>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="md-mono md-muted md-sm" role="status">{move || {
                tf(
                  "exam.mistakes-count-line",
                  &[
                    &list_total.get().to_string(),
                    &records.with(Vec::len).to_string(),
                  ],
                )
            }}</span>
            <span class="md-muted md-sm">{move || t("exam.mistakes-filter-hint")}</span>
          </div>
        </div>
      </section>

      // ---------- 复习前瞻 / 未来 7 天待复习 ----------
      <section class="md-panel md-panel-flush md-panel-inset">
        <div class="md-section-title">
          <h2 class="min-w-0">{move || t("exam.mistakes-forecast-panel")}</h2>
          <span class="md-card-meta md-label">
            {move || t("exam.mistakes-forecast-kicker")}
          </span>
        </div>
        <div class="flex flex-col gap-2.5 p-3.5">
          <div class="md-due">
            {(0..7)
              .map(|i| {
                // 日期本身与语言无关，只有「今天」两个字要跟着语言走：标签做成闭包，
                // 在视图 / `aria-label` 的响应式闭包里求值，切语言后才会换；
                // 日期跟着 `now` 派生：页面跨午夜常开时，整条轴会自己翻到新的一天。
                let md = Signal::derive(move || {
                  let day = crate::util::local_day(
                    now.get() as f64 + i as f64 * ham_web_core::mistake_book::DAY_MS as f64,
                  );
                  day.get(5..).unwrap_or(&day).to_owned()
                });
                let label = Signal::derive(move || {
                  if i == 0 {
                    format!("{} {}", md.get(), t("exam.today"))
                  } else {
                    md.get()
                  }
                });
                let bar_height = move || {
                  let n = due_values.with(|v| v[i]);
                  // 0 题的日子不画柱（只留日期标签）：4px 的「最小柱」会把
                  // 「没有待复习」读成「有一点」；连 1px 描边也不留，避免在轴线上留下假刻度。
                  if n == 0 {
                    return "display: none".to_owned();
                  }
                  let h = (n as f64 / due_max.get() as f64 * 120.0).max(4.0);
                  format!("height: {h:.0}px")
                };
                view! {
                  <button
                    type="button"
                    class="md-due-col"
                    data-today=(i == 0).to_string()
                    aria-pressed=move || (due_day.get() == Some(i)).to_string()
                    aria_label=Signal::derive(move || {
                        let n = due_values.with(|v| v[i]);
                        tp("exam.category-questions", n, &[&label.get(), &n.to_string()])
                    })
                    on:click=move |_| {
                      set_due_day(if due_day.get_untracked() == Some(i) {
                        None
                      } else {
                        Some(i)
                      })
                    }
                  >
                    <span class="md-due-bar" style=bar_height></span>
                    <span class="md-due-label">{move || label.get()}</span>
                  </button>
                }
              })
              .collect_view()}
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="md-muted md-sm">{move || {
                tf(
                  "exam.mistakes-forecast-foot",
                  &[
                    &due_total.get().to_string(),
                    &due_values.with(|v| v.first().copied().unwrap_or(0)).to_string(),
                    &due_max.get().to_string(),
                  ],
                )
            }}</span>
            <span class="md-label">{move || t("exam.mistakes-forecast-hint")}</span>
          </div>
        </div>
      </section>

      // ---------- 诊断两栏：薄弱分类 / 归因热力 ----------
      <div class="md-chart-pair">
        <div class="md-panel md-panel-flush">
          <div class="md-section-title">
            <h3 class="min-w-0">{move || t("exam.mistakes-weak-panel")}</h3>
            <span class="md-card-meta md-label">{move || t("exam.mistakes-weak-kicker")}</span>
          </div>
          <div class="flex flex-col gap-2.5 p-3.5">
            <crate::kit_modern::ModernDistRows rows=weak_rows on_select=on_weak_select />
            <div class="mt-1 border-t pt-2.5">
              <h3 class="mb-2 text-sm">{move || t("learning.memory-consolidation")}</h3>
              // 四档间隔各一段：颜色走现代 token（红 / 金 / 蓝 / 绿），图例里同色的小方块与文字一一对应
              // （只靠色块的话，读屏与色觉障碍用户对不上哪一段是哪一档）。
              // 读 `mastery`（`records` 派生的 `Memo`）：移出错题 / 重练结束后与同页其它面板一起刷新。
              {move || {
                let m = mastery.get();
                let total = m.total();
                let seg = |n: usize, color: &'static str| {
                  view! {
                    <div style=format!("width: {}; background-color: var({color})", mem_width(n, total))></div>
                  }
                };
                let key = |color: &'static str, text: String| {
                  view! {
                    <span class="inline-flex items-center gap-1">
                      <span
                        class="inline-block h-2 w-2"
                        style=format!("background-color: var({color})")
                        aria-hidden="true"
                      ></span>
                      {text}
                    </span>
                  }
                };
                view! {
                  <div class="flex h-3 w-full overflow-hidden" style="background-color: var(--md-surface-2)">
                    {seg(m.learning, "--md-danger")}
                    {seg(m.short, "--md-gold")}
                    {seg(m.medium, "--md-blue")}
                    {seg(m.mature, "--md-green")}
                  </div>
                  <div class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    {key("--md-danger", tf("learning.learning", &[&m.learning.to_string()]))}
                    {key("--md-gold", tf("learning.1-6-days", &[&m.short.to_string()]))}
                    {key("--md-blue", tf("learning.7-20-days", &[&m.medium.to_string()]))}
                    {key("--md-green", tf("learning.21-days", &[&m.mature.to_string()]))}
                  </div>
                }
              }}
            </div>
            <p class="md-muted md-sm">{move || t("exam.mistakes-weak-note")}</p>
          </div>
        </div>
        <div class="md-panel md-panel-flush">
          <div class="md-section-title">
            <h3 class="min-w-0">{move || t("exam.mistakes-heat-panel")}</h3>
            <span class="md-card-meta md-label">{move || t("exam.mistakes-heat-kicker")}</span>
          </div>
          <div class="flex flex-col gap-2.5 p-3.5">
            <div class="md-topic-heat-rows">
              {move || {
                let (cols, rows) = heat.get();
                if rows.is_empty() {
                  return view! { <p class="md-muted md-sm">{move || t("exam.mistakes-heat-empty")}</p> }
                    .into_any();
                }
                let columns = format!("grid-template-columns: repeat({}, minmax(0, 1fr))", cols.len());
                view! {
                  <div class="md-topic-heat-row md-topic-heat-head-row">
                    <span class="md-topic-heat-domain md-label">
                      {move || t("exam.mistakes-heat-corner")}
                    </span>
                    <div class="md-topic-heat-cells" style=columns.clone()>
                      {cols
                        .iter()
                        .map(|(name, _, _)| {
                          // 知识点名与域名是 `crates/core` 的中文原文：在这个响应式闭包里翻译，
                          // 词典晚到 / 切语言后整块重算，不会停在中文。
                          let name = crate::data::kt_tracked(name);
                          view! { <span class="md-topic-heat-head md-label" title=name.clone()>{name.clone()}</span> }
                        })
                        .collect_view()}
                    </div>
                  </div>
                  {rows
                    .into_iter()
                    .map(|(domain, cells)| {
                      let domain = crate::data::core_text_tracked(domain);
                      view! {
                        <div class="md-topic-heat-row">
                          <span class="md-topic-heat-domain md-label" title=domain.clone()>{domain.clone()}</span>
                          <div class="md-topic-heat-cells" style=columns.clone()>
                            {cells
                              .iter()
                              .enumerate()
                              .map(|(i, cell)| {
                                let (name, code, _) = cols[i];
                                let name = crate::data::kt_tracked(name);
                                match cell {
                                  Some(n) => {
                                    let n = *n;
                                    let lv = ham_web_core::mistake_book::heat_level(n, heat_max.get());
                                    let cell_name = format!("{domain} / {name}");
                                    view! {
                                      <button
                                        type="button"
                                        class="md-topic-heat-cell"
                                        data-lv=lv.to_string()
                                        aria-pressed=move || (topic.get() == Some(code)).to_string()
                                        aria_label=tf(
                                          "exam.mistakes-heat-cell",
                                          &[&cell_name, &n.to_string()],
                                        )
                                        title=format!("{cell_name} · {n}")
                                        on:click=move |_| {
                                          set_topic(if topic.get_untracked() == Some(code) {
                                            None
                                          } else {
                                            Some(code)
                                          })
                                        }
                                      ></button>
                                    }
                                      .into_any()
                                  }
                                  // 这一列的知识点不属于本域：留空底格（与设计板的 0 档同一读法）。
                                  None => view! {
                                    <span class="md-topic-heat-cell" data-lv="0" aria-hidden="true"></span>
                                  }
                                    .into_any(),
                                }
                              })
                              .collect_view()}
                          </div>
                        </div>
                      }
                    })
                    .collect_view()}
                }
                  .into_any()
              }}
            </div>
            <div class="md-topic-heat-legend">
              <span class="md-label">{move || t("learning.less")}</span>
              {(0..=4u8)
                .map(|lv| view! { <span class="md-topic-heat-swatch" data-lv=lv.to_string()></span> })
                .collect_view()}
              <span class="md-label">{move || t("learning.more")}</span>
            </div>
          </div>
        </div>
      </div>

      // ---------- 待排查题目 / LIST ----------
      <section class="md-panel md-panel-flush">
        <div class="md-section-title">
          <h2 class="min-w-0">{move || t("exam.mistakes-list-panel")}</h2>
          <span class="md-card-meta md-label">{move || t("exam.mistakes-list-kicker")}</span>
        </div>
        <div class="flex flex-col gap-2.5 p-3.5">
          <div class="flex flex-col gap-2.5">
            {filtered_empty}
            <For
              each=page_items
              key=|m| m.key.clone()
              children=move |m| {
                view! {
                  <MistakeCard
                    record=m
                    // 卡内「到期 / 剩几天」是建卡时的快照（见列表注释）；这里不跟踪 `now`，
                    // 避免每分钟把可见的几十张卡整体重建一遍。
                    now_ms=now.get_untracked()
                    fresh=fresh.read_only()
                    bookmarks=bookmarks
                    on_remove=remove
                  />
                }
              }
            />
          </div>
          <LoadMore visible=visible total=list_total step=PAGE />
        </div>
      </section>
    }
    .into_any()
  };

  if modern {
    let count_badge = ViewFn::from(move || {
      view! { <Badge tone=BadgeTone::Accent>{move || count_text()}</Badge> }
    });
    let actions = ViewFn::from(move || {
      view! {
        {move || {
          idle()
            .then(|| {
              view! {
                <Button
                  variant=Variant::Default
                  size=Size::Sm
                  disabled=Signal::derive(move || due_count.get() == 0)
                  on_click=Callback::new(move |_| start_due())
                >
                  {move || tf("learning.due-today", &[&due_count.get().to_string()])}
                </Button>
                <Button
                  variant=Variant::Secondary
                  size=Size::Sm
                  on_click=Callback::new(move |_| start_all())
                >
                  {move || t("learning.retry-all")}
                </Button>
                <Button
                  variant=Variant::Secondary
                  size=Size::Sm
                  on_click=Callback::new(move |_| start_cards())
                >
                  {move || t("learning.flashcard-review")}
                </Button>
                <Button
                  variant=Variant::Secondary
                  size=Size::Sm
                  on_click=Callback::new(move |_| export())
                >
                  {move || t("learning.export")}
                </Button>
                <ButtonLink
                  href=Signal::derive(move || match bank.get() {
                    Some(b) => format!("/print?src=mistakes&bank={b}"),
                    None => "/print?src=mistakes".to_owned(),
                  })
                  variant=Variant::Secondary
                  size=Size::Sm
                >
                  {move || t("learning.print")}
                </ButtonLink>
                <Button
                  variant=Variant::Ghost
                  size=Size::Sm
                  class="text-muted-foreground"
                  on_click=Callback::new(move |_| confirm_clear.set(true))
                >
                  {move || t("learning.clear")}
                </Button>
              }
            })
        }}
      }
    });
    return view! {
      <div class="md-root">
        <div class="md-page">
          <crate::kit_modern::ModernPageHead
            title=Signal::derive(move || t("exam.mistakes-title"))
            subtitle=Signal::derive(move || {
                tf("learning.questions-answered-wrong-in", &[&MASTER_STREAK.to_string()])
            })
            badge=count_badge
            actions=actions
          >
            {move || {
              confirm_clear
                .get()
                .then(|| {
                  view! {
                    <div class="flex flex-wrap items-center gap-2 py-2 text-sm">
                      <span class="mr-auto text-hp-text">
                        {move || t("learning.clear-all-mistakes-this")}
                      </span>
                      <Button
                        variant=Variant::Destructive
                        size=Size::Sm
                        on_click=Callback::new(move |_| {
                          study::clear_book();
                          confirm_clear.set(false);
                          refresh();
                        })
                      >
                        {move || t("learning.clear")}
                      </Button>
                      <Button
                        variant=Variant::Outline
                        size=Size::Sm
                        on_click=Callback::new(move |_| confirm_clear.set(false))
                      >
                        {move || t("exam.cancel")}
                      </Button>
                    </div>
                  }
                })
            }}
          </crate::kit_modern::ModernPageHead>
          <div class="flex flex-col gap-4">{move || content()}</div>
        </div>
      </div>
    }
    .into_any();
  }

  // 像素风：沿用旧版页面。
  view! {
    <div class="min-h-svh animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.mistakes")
        subtitle=move || tf("learning.questions-answered-wrong-in", &[&MASTER_STREAK.to_string()])
        actions=ViewFn::from(move || {
          view! {
            {move || {
              idle()
                .then(|| {
                  view! {
                    <Button
                      variant=Variant::Default
                      size=Size::Sm
                      disabled=Signal::derive(move || due_count.get() == 0)
                      on_click=Callback::new(move |_| start_due())
                    >
                      {move || tf("learning.due-today", &[&due_count.get().to_string()])}
                    </Button>
                    <Button
                      variant=Variant::Outline
                      size=Size::Sm
                      on_click=Callback::new(move |_| start_all())
                    >
                      {move || t("learning.retry-all")}
                    </Button>
                    <Button
                      variant=Variant::Outline
                      size=Size::Sm
                      on_click=Callback::new(move |_| start_cards())
                    >
                      {move || t("learning.flashcard-review")}
                    </Button>
                    <Button
                      variant=Variant::Outline
                      size=Size::Sm
                      on_click=Callback::new(move |_| export())
                    >
                      {move || t("learning.export")}
                    </Button>
                    <ButtonLink
                      href=Signal::derive(move || match bank.get() {
                        Some(b) => format!("/print?src=mistakes&bank={b}"),
                        None => "/print?src=mistakes".to_owned(),
                      })
                      variant=Variant::Outline
                      size=Size::Sm
                    >
                      {move || t("learning.print")}
                    </ButtonLink>
                    <Button
                      variant=Variant::Ghost
                      size=Size::Sm
                      class="text-muted-foreground"
                      on_click=Callback::new(move |_| confirm_clear.set(true))
                    >
                      {move || t("learning.clear")}
                    </Button>
                  }
                })
            }}
            <span class="border px-3 py-1 text-xs text-muted-foreground">
              {move || match bank.get() {
                Some(b) => tp(
                  "learning.class-mistakes-total",
                  records.with(Vec::len) as u32,
                  &[
                    &b.to_string(),
                    &bank_count.get().to_string(),
                    &records.with(Vec::len).to_string(),
                  ],
                ),
                None => tp("learning.mistakes-total", records.with(Vec::len), &[&records.with(Vec::len).to_string()]),
              }}
            </span>
          }
        })
      >
        {move || {
          confirm_clear.get().then(|| {
            view! {
              <div class="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 pb-3 text-sm">
                <span class="mr-auto text-hp-text">{move || t("learning.clear-all-mistakes-this")}</span>
                <Button
                  variant=Variant::Destructive
                  size=Size::Sm
                  on_click=Callback::new(move |_| {
                                    study::clear_book();
                                    confirm_clear.set(false);
                                    refresh();
                                  })
                >
                  {move || t("learning.clear")}
                </Button>
                <Button
                  variant=Variant::Outline
                  size=Size::Sm
                  on_click=Callback::new(move |_| confirm_clear.set(false))
                >
                  {move || t("exam.cancel")}
                </Button>
              </div>
            }
          })
        }}
      </PageHeader>
      <PageContainer class="space-y-4">{move || content()}</PageContainer>
    </div>
  }
  .into_any()
}
