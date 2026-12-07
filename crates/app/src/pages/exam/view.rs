use std::collections::HashMap;
use std::sync::Arc;
use std::time::Duration;

use ham_web_core::exam::CustomPaper;
use ham_web_core::exam_clock::{ClockTone, crossed_line};
use ham_web_core::saved_state::{ExamSavedState, keys};
use ham_web_core::text::format_ms;
use ham_web_core::weak_exam::{self, CategoryDelta};
use ham_web_core::{ExamRule, ExamScore, QuestionItem};
use leptos::prelude::*;
use leptos::task::spawn_local;
use leptos_router::NavigateOptions;
use leptos_router::hooks::{use_navigate, use_query_map};
use send_wrapper::SendWrapper;
use wasm_bindgen::JsCast;

use crate::components::common::{ExplanationCard, MessageDialog, PageContainer, PageLoading};
use crate::components::exam::{
  AnswerCardFilter, AnswerCardPanel, AnswerCardSheet, CustomPaperDialog, ExamResultDialog,
  ExamResumeDialog, ExamSettingsDialog, ExamSubmitConfirmDialog, RulesWalkthroughDialog,
};
use crate::components::question_card::QuestionCard;
use crate::components::shortcut_help::ShortcutHelpDialog;
use crate::data;
use crate::pages::{DEFAULT_TITLE, use_bank_query, use_no_site_footer};
use crate::shortcuts::{DigitDetail, Shortcuts, digit_answer, use_question_shortcuts};
use crate::store;
use crate::ui::{ButtonLink, Size, Variant, push_error, push_info};
use crate::util::now_ms;
use crate::util::set_title;
use crate::util::storage;
use ham_web_core::exam_review::{ExamReview, ReviewItem};

use super::boss_stage::BossStage;
use super::exam_bottom_bar::ExamBottomBar;
use super::exam_header::ExamHeader;
use super::paper::pick_paper;
use super::store::ExamStore;
use crate::i18n::{bank_class, t, tf};

#[component]
pub fn ExamPage() -> impl IntoView {
  set_title(DEFAULT_TITLE);
  use_no_site_footer();
  let (version, bank) = use_bank_query();
  let query = use_query_map();
  // 薄弱项组卷不保存断点，也不覆盖常规模考的断点
  let weak = Memo::new(move |_| query.with(|q| q.get("mode")).as_deref() == Some("weak"));
  // 自定义组卷：自选题量与分类范围，同样不保存断点、不计入备考状态。
  let custom = Memo::new(move |_| query.with(|q| q.get("mode")).as_deref() == Some("custom"));
  // 是否按分类占比抽题（贴近真实大纲分布）。
  let weighted = RwSignal::new(storage::get("exam:weighted").as_deref() == Some("1"));
  let strict = RwSignal::new(storage::get("exam:strict").as_deref() == Some("1"));
  let deltas = RwSignal::new(Vec::<CategoryDelta>::new());
  let wrong_count = RwSignal::new(0usize);
  let store = ExamStore::new();

  // 机考仿真：考试进行中进入全屏，结束后退出全屏。
  Effect::new(move |_| {
    let active = strict.get() && store.end_at.get().is_some();
    let doc = crate::util::document();
    if active && doc.fullscreen_element().is_none() {
      if let Some(el) = doc.document_element() {
        let _ = el.request_fullscreen();
      }
    } else if !active && doc.fullscreen_element().is_some() {
      doc.exit_fullscreen();
    }
  });
  let bank_all = RwSignal::new(Arc::<Vec<QuestionItem>>::new(Vec::new()));

  let loading = RwSignal::new(true);
  let settings_open = RwSignal::new(false);
  let help_open = RwSignal::new(false);
  let result_open = RwSignal::new(false);
  let confirm_open = RwSignal::new(false);
  let card_open = RwSignal::new(false);
  let filter = RwSignal::new(AnswerCardFilter::All);
  let show_explanation = RwSignal::new(true);
  let error_open = RwSignal::new(false);
  let error_text = RwSignal::new(String::new());
  let resume_open = RwSignal::new(false);
  let pending: RwSignal<Option<ExamSavedState>> = RwSignal::new(None);
  let remaining = RwSignal::new(0i64);
  // 整页结算（设计板 `结算 / QSO REPORT`）：交卷后先看到读数，点「返回窗口」才回到逐题回顾。
  // 成绩弹层仍会同时弹出（分享卡与交卷当下的结论在那边），关掉弹层后落在结算页上。
  let report_open = RwSignal::new(false);
  // 「重练错题」的去处：成绩弹层与整页结算同用一条链接。
  let retry_href = Signal::derive(move || format!("/practice?bank={}&src=exam", bank.get()));
  // 本场用时：交卷那一刻定一次，结算页与成绩弹层读同一个值。
  let elapsed_ms = RwSignal::new(0i64);
  let generation = StoredValue::new(0u32);
  let help_shown = StoredValue::new(false);
  // 考场规则演练：机考仿真开启时，开考先过一遍规则对照，确认后才真正开始。
  let rules_open = RwSignal::new(false);
  let pending_start = StoredValue::new(None::<(crate::data::Questions, ExamRule)>);
  let begin = Callback::new(move |(picked, r): (crate::data::Questions, ExamRule)| {
    if strict.get_untracked() {
      pending_start.set_value(Some((picked, r)));
      rules_open.set(true);
    } else {
      store.start(picked, r);
    }
  });
  // 演练被 Esc / 点遮罩 / × 关掉而没点「开始」：挂起的组卷作废并回练习页（与「暂不开始」一致），
  // 否则考场里没有题、页面落到「题库不可用」，用户无路可走。确认路径会先取走 `pending_start`，不会误触发。
  let leave_to_practice = use_navigate();
  Effect::new(move |prev: Option<bool>| {
    let open = rules_open.get();
    if prev == Some(true) && !open && pending_start.with_value(Option::is_some) {
      pending_start.set_value(None);
      leave_to_practice("/practice", NavigateOptions::default());
    }
    open
  });

  let custom_paper = RwSignal::new(None::<CustomPaper>);
  let custom_open = RwSignal::new(false);
  // 自定义组卷时按用户配置生成规则，否则用 A/B/C 标准规则。
  let rule = Memo::new(move |_| {
    custom_paper
      .get()
      .map_or_else(|| ExamRule::of(bank.get()), |p| p.rule())
  });

  // 每个题库的答题卡筛选与解析显示偏好
  Effect::new(move |_| {
    let b = bank.get();
    filter.set(
      storage::get(&keys::answer_card_filter(b))
        .and_then(|s| AnswerCardFilter::parse(&s))
        .unwrap_or_default(),
    );
    show_explanation.set(storage::get(&keys::exam_show_explanation(b)).as_deref() != Some("0"));
  });

  // 加载题库、抽题或准备恢复
  Effect::new(move |_| {
    let (v, b, weak, weighted) = (version.get(), bank.get(), weak.get(), weighted.get());
    let is_custom = custom.get();
    let paper = custom_paper.get();
    // 自定义组卷尚未配置：打开对话框等待用户确认（触发 custom_paper 变化）后再组卷。
    if is_custom && paper.is_none() {
      custom_open.set(true);
      return;
    }
    store.reset();
    // 开始一场新考试时清除上一场暂存的错题列表，避免「重练错题」读到旧数据。
    store::clear_wrong_exam(b);
    deltas.set(Vec::new());
    loading.set(true);
    pending.set(None);
    resume_open.set(false);
    generation.update_value(|g| *g += 1);
    let current = generation.get_value();
    let current_rule = rule.get();
    spawn_local(async move {
      let result = data::load_bank(v.as_deref(), b, true).await;
      if generation.try_get_value() != Some(current) {
        return;
      }
      match result {
        Ok(all) => {
          bank_all.set(all.clone());
          let saved = (!weak && !is_custom)
            .then(|| store::load_exam(b, v.as_deref()))
            .flatten()
            .filter(|s| s.should_resume(now_ms()));
          if let Some(saved) = saved {
            store.questions.set(Arc::new(saved.reconstruct(&all)));
            store.end_at.set(Some(saved.end_at_ms));
            pending.set(Some(saved));
            resume_open.set(true);
          } else {
            begin.run((
              Arc::new(pick_paper(&all, b, weak, weighted, paper.as_ref())),
              current_rule,
            ));
          }
        }
        Err(_) => {
          error_text.set(tf("exam.bank-unavailable", &[&b.to_string()]));
          error_open.set(true);
        }
      }
      loading.set(false);
    });
  });

  let submit = move || {
    store.finished.set(true);
    // 本场用时：交卷这一刻定一次，结算页、成绩弹层与逐题耗时统计读同一个值。
    let elapsed = (now_ms() - store.started_ms.get_untracked()).max(0);
    elapsed_ms.set(elapsed);
    // 交卷的这一秒起 `tick` 不再更新读数：把剩余时间同步到交卷当下，别停在上一次 tick 的旧值上。
    if let Some(end) = store.end_at.get_untracked() {
      remaining.set((end - now_ms()).max(0));
    }
    // 自定义组卷与薄弱项组卷一样：不保存断点、不计入备考状态。
    let (b, is_weak) = (
      bank.get_untracked(),
      weak.get_untracked() || custom.get_untracked(),
    );
    if !is_weak {
      store::clear_exam(b, version.get_untracked().as_deref());
    }
    // 保存本次成绩到历史
    let answers = store.answers.get_untracked();
    let sc = store
      .questions
      .with(|qs| ExamScore::calculate(qs, |q, i| answers.get(&q.answer_key(i)).map(Vec::as_slice)));
    crate::exam_history::save(b, sc, is_weak);
    // 存一份逐题快照供「考后复盘」页使用：交卷弹窗关掉后，原本就再也回不去
    // 逐题对错与解析了。只保留最近一次，避免占满本地存储。
    let review = ExamReview {
      bank: b.as_str().to_owned(),
      finished_at_ms: now_ms(),
      items: store.questions.with_untracked(|qs| {
        qs.iter()
          .enumerate()
          .map(|(i, q)| ReviewItem {
            id: q.answer_key(i),
            code: q.j_code().unwrap_or_default().to_owned(),
            question: q.question.clone(),
            options: q
              .options
              .iter()
              .map(|o| format!("{}. {}", o.key, o.text))
              .collect(),
            answer: q.answer_keys.clone(),
            given: answers.get(&q.answer_key(i)).cloned().unwrap_or_default(),
            explanation: q.explanation.clone().unwrap_or_default(),
            category: q.p_code().unwrap_or_default().to_owned(),
          })
          .collect()
      }),
    };
    // 直接写，不再推到宏任务：构建 `ReviewItem` 列表（克隆题干/选项/解析）本就是同步
    // 完成的，被推迟的只剩一次 JSON 序列化，收益很小；而推迟会留下「交卷后立刻关掉
    // 标签页就丢快照」的窗口。快照只保留最近一次，丢了就再也回不来。
    store::save_exam_review(&review);
    let before = crate::study::load_stats();
    deltas.set(store.questions.with_untracked(|qs| {
      weak_exam::compare(
        qs,
        |i| {
          answers
            .get(&qs[i].answer_key(i))
            .is_some_and(|a| qs[i].is_answer_correct(a))
        },
        before.bank(b),
      )
    }));
    result_open.set(true);
    // 结算页与弹层同时就位：关掉弹层看到的是本轮读数，而不是直接落回题目流。
    report_open.set(true);
    store.questions.with_untracked(|qs| {
      let answered: Vec<(&QuestionItem, &[String])> = qs
        .iter()
        .enumerate()
        .filter_map(|(i, q)| answers.get(&q.answer_key(i)).map(|a| (q, a.as_slice())))
        .collect();
      let per = if answered.is_empty() {
        0
      } else {
        elapsed as u64 / answered.len() as u64
      };
      crate::study::record_many(answered.into_iter().map(|(q, a)| (q, a, per)));
      // 收集本次错题（含未作答的题），暂存供练习页一键重练。
      let wrong: Vec<QuestionItem> = qs
        .iter()
        .enumerate()
        .filter(|(i, q)| {
          !answers
            .get(&q.answer_key(*i))
            .is_some_and(|a| q.is_answer_correct(a))
        })
        .map(|(_, q)| q.clone())
        .collect();
      wrong_count.set(wrong.len());
      store::save_wrong_exam(b, &wrong);
    });
  };

  let (swipe_start, swipe_end) = crate::gesture::swipe_handlers(Callback::new(move |s| match s {
    crate::gesture::Swipe::Left => store.next(),
    crate::gesture::Swipe::Right => {
      if !strict.get_untracked() {
        store.prev();
      }
    }
  }));

  // 倒计时：每秒一次，顺带负责「跨档提醒」和「时间到」。
  // `prev_left` 用来判定「这一秒刚好跨过某条线」—— 提醒由跨越触发而不是由所处档位触发，
  // 每条线一场考试只响一次。首次 tick 前它是 0，随后跳到真实剩余是「往回走」，不算跨越。
  let prev_left = StoredValue::new(0i64);
  let tick = move || {
    // 交卷后读数停在交卷那一刻：结算页的头条还在，继续倒数会让人以为考试还没结束。
    if store.finished.get_untracked() {
      return;
    }
    let Some(Some(end)) = store.end_at.try_get_untracked() else {
      return;
    };
    let left = (end - now_ms()).max(0);
    let prev = prev_left.get_value();
    prev_left.set_value(left);
    remaining.set(left);
    let live = pending.with_untracked(Option::is_none);
    if live && let Some(tone) = crossed_line(prev, left, rule.get_untracked().duration_ms()) {
      let clock = format_ms(left);
      match tone {
        ClockTone::Warn => push_info(tf("exam.time-warning", &[&clock])),
        ClockTone::Danger => push_error(tf("exam.time-danger", &[&clock])),
        ClockTone::Calm => {}
      }
    }
    if left == 0 && live {
      // 以前超时直接弹成绩，没有任何交代；用户会以为是自己误点了交卷。
      push_error(t("exam.time-up-submitted"));
      submit();
    }
  };
  Effect::new(move |_| {
    store.end_at.track();
    tick();
  });
  if let Ok(handle) = set_interval_with_handle(tick, Duration::from_secs(1)) {
    on_cleanup(move || handle.clear());
  }

  // 持久化进度
  Effect::new(move |_| {
    let qs = store.questions.get();
    let answers = store.answers.get();
    let flags = store.flags.get();
    let index = store.index.get();
    let (Some(end_at), false) = (store.end_at.get(), store.finished.get()) else {
      return;
    };
    if qs.is_empty()
      || pending.with(Option::is_some)
      || weak.get_untracked()
      || custom.get_untracked()
    {
      return;
    }
    let mut answers_by_position = Vec::with_capacity(qs.len());
    let mut flags_by_position = Vec::with_capacity(qs.len());
    for (i, q) in qs.iter().enumerate() {
      let key = q.answer_key(i);
      answers_by_position.push(answers.get(&key).filter(|a| !a.is_empty()).cloned());
      flags_by_position.push(flags.get(&key).copied().unwrap_or(false));
    }
    store::save_exam(&ExamSavedState {
      version: 2,
      bank: bank.get_untracked(),
      version_id: version.get_untracked(),
      timestamp: now_ms(),
      end_at_ms: end_at,
      index,
      answers_by_position,
      flags_by_position,
      total: qs.len(),
      question_ids: Some(qs.iter().map(QuestionItem::stable_id).collect()),
      questions_snapshot: None,
    });
  });

  // 「还在考试中」的统一判据：没交卷、已经开考（有结束时刻）、且没有挂起的恢复弹层。
  let exam_live = move || {
    store.finished.try_get_untracked() == Some(false)
      && store.end_at.try_get_untracked().flatten().is_some()
      && pending.with_untracked(Option::is_none)
  };

  // 刷新 / 关标签页：浏览器只允许原生确认框（文案与样式都不受页面控制），保留。
  let unload = window_event_listener_untyped("beforeunload", move |e| {
    if exam_live() {
      e.prevent_default();
      let _ = js_sys::Reflect::set(
        &e,
        &"returnValue".into(),
        &t("exam.exam-in-progress-the").into(),
      );
    }
  });
  let unload = SendWrapper::new(Some(unload));
  on_cleanup(move || {
    if let Some(h) = unload.take() {
      h.remove();
    }
  });

  // 站内跳转：顶栏 / 菜单 / 页脚里的链接在考试进行中改走自定义确认框。
  // 路由的全局点击监听在 window 冒泡阶段，这里用 document 捕获阶段先拦下来；
  // 只认普通左键的站内路径链接，新标签页 / 下载 / 外链 / 带锚点的链接放行。
  let guard_nav = use_navigate();
  let guard_click = wasm_bindgen::closure::Closure::<dyn FnMut(web_sys::MouseEvent)>::new(
    move |ev: web_sys::MouseEvent| {
      if !exam_live()
        || ev.default_prevented()
        || ev.button() != 0
        || ev.ctrl_key()
        || ev.meta_key()
        || ev.shift_key()
        || ev.alt_key()
      {
        return;
      }
      let Some(anchor) = ev
        .target()
        .and_then(|t| t.dyn_into::<web_sys::Element>().ok())
        .and_then(|el| el.closest("a[href]").ok().flatten())
      else {
        return;
      };
      let href = anchor.get_attribute("href").unwrap_or_default();
      if href.is_empty()
        || href.starts_with('#')
        // 站内路径带 hash（如 `/exam#top`）只是页内滚动，同样不会离开本页。
        || href.contains('#')
        || href.starts_with("//")
        || !href.starts_with('/')
        || anchor.has_attribute("download")
        || anchor
          .get_attribute("target")
          .is_some_and(|t| t.eq_ignore_ascii_case("_blank"))
      {
        return;
      }
      // 当前地址（含查询）点了不会离开：放行，避免点当前导航项也弹框。
      let location = crate::util::window().location();
      let current = format!(
        "{}{}",
        location.pathname().unwrap_or_default(),
        location.search().unwrap_or_default()
      );
      if href == current {
        return;
      }
      ev.prevent_default();
      ev.stop_propagation();
      let navigate = guard_nav.clone();
      let target = href.clone();
      // 薄弱项 / 自定义组卷不写断点：必须说清「离开后需重新组卷」，不能沿用「进度已保存」。
      let description = if weak.get_untracked() || custom.get_untracked() {
        t("exam.leave-exam-desc-unsaved")
      } else {
        t("exam.leave-exam-desc")
      };
      crate::ui::confirm(
        t("exam.leave-exam-title"),
        description,
        t("exam.leave-exam-confirm"),
        crate::ui::ConfirmTone::Normal,
        Callback::new(move |()| navigate(&target, NavigateOptions::default())),
      );
    },
  );
  let _ = crate::util::document().add_event_listener_with_callback_and_bool(
    "click",
    guard_click.as_ref().unchecked_ref(),
    true,
  );
  let guard_click = SendWrapper::new(guard_click);
  on_cleanup(move || {
    let guard = guard_click.take();
    let _ = crate::util::document().remove_event_listener_with_callback_and_bool(
      "click",
      guard.as_ref().unchecked_ref(),
      true,
    );
  });

  // 首次进入自动展示快捷键说明。风格在构造期取一次：副作用闭包里不再碰上下文。
  let modern_skin = crate::kit::is_modern_at_mount();
  Effect::new(move |_| {
    if help_shown.get_value() || store.questions.with(|q| q.is_empty()) {
      return;
    }
    help_shown.set_value(true);
    if store::help_seen(keys::HELP_SEEN_EXAM) {
      return;
    }
    // 现代风 + 触屏：设置弹层里的键位表在粗指针下整段不显示（`.md-shortcut-list`），
    // 自动弹出的只剩几个常规设置，白白挡住首屏。直接记成「看过」，之后不再尝试。
    // 只对现代风生效：像素风在触屏上仍显示键位表（带键盘的平板用得上），照常首次提示。
    if modern_skin && crate::util::is_coarse_pointer() {
      store::mark_help_seen(keys::HELP_SEEN_EXAM);
      return;
    }
    if let Ok(handle) = set_timeout_with_handle(
      move || {
        settings_open.try_set(true);
        store::mark_help_seen(keys::HELP_SEEN_EXAM);
      },
      Duration::from_millis(300),
    ) {
      on_cleanup(move || handle.clear());
    }
  });

  let selected = Signal::derive(move || {
    store
      .current_key()
      .and_then(|k| store.answers.with(|a| a.get(&k).cloned()))
      .unwrap_or_default()
  });
  let set_answer = Callback::new(move |ans: Vec<String>| {
    if let Some(k) = store.current_key() {
      store.answers.update(|a| {
        a.insert(k, ans);
      });
    }
  });
  let answered = Signal::derive(move || {
    store
      .answers
      .with(|a| a.values().filter(|v| !v.is_empty()).count())
  });
  let flagged = Signal::derive(move || store.flags.with(|f| f.values().filter(|v| **v).count()));
  let is_flagged = Signal::derive(move || {
    store
      .current_key()
      .is_some_and(|k| store.flags.with(|f| f.get(&k).copied().unwrap_or(false)))
  });
  let on_toggle_flag = Callback::new(move |()| {
    if let Some(k) = store.current_key() {
      store.flags.update(|f| {
        let v = f.entry(k).or_insert(false);
        *v = !*v;
      });
    }
  });
  let score = Signal::derive(move || {
    let answers = store.answers.get();
    store
      .questions
      .with(|qs| ExamScore::calculate(qs, |q, i| answers.get(&q.answer_key(i)).map(Vec::as_slice)))
  });
  let total = Signal::derive(move || store.len());
  let percent = Signal::derive(move || {
    let n = store.len();
    if n == 0 {
      0
    } else {
      ((store.index.get() + 1) as f64 / n as f64 * 100.0).round() as i64
    }
  });

  use_question_shortcuts(Shortcuts {
    on_prev: Callback::new(move |()| {
      if !strict.get_untracked() {
        store.prev();
      }
    }),
    on_next: Callback::new(move |()| store.next()),
    on_digit: Callback::new(move |(n, d): (usize, DigitDetail)| {
      if store.finished.get_untracked() {
        return;
      }
      let Some((_, q)) = store.current() else {
        return;
      };
      let keys: Vec<String> = q.options.iter().map(|o| o.key.clone()).collect();
      if let Some(next) = digit_answer(
        &keys,
        q.is_multiple(),
        &selected.get_untracked(),
        n,
        d.strict,
      ) {
        set_answer.run(next);
      }
    }),
    enter_search: None,
    on_help: Some(Callback::new(move |()| help_open.set(true))),
  });

  let on_resume = Callback::new(move |()| {
    let Some(saved) = pending.get_untracked() else {
      return;
    };
    let qs = store.questions.get_untracked();
    let mut answers = HashMap::new();
    let mut flags = HashMap::new();
    for (pos, q) in qs.iter().enumerate() {
      let key = q.answer_key(pos);
      if let Some(Some(a)) = saved.answers_by_position.get(pos)
        && !a.is_empty()
      {
        answers.insert(key.clone(), a.clone());
      }
      if saved.flags_by_position.get(pos).copied().unwrap_or(false) {
        flags.insert(key, true);
      }
    }
    store.answers.set(answers);
    store.flags.set(flags);
    store.index.set(saved.index.min(qs.len().saturating_sub(1)));
    store.end_at.set(Some(saved.end_at_ms));
    // 恢复后的「本场用时」按剩余时间反推：`started_ms` 在页面重建时是 0，
    // 直接拿它算会让结算页的「用时」变成从 1970 年算起的巨型数字。存档只保留 `end_at_ms`，
    // 总时长取当前规则：自定义 / 薄弱项组卷不存断点，能恢复的一定是本题库的标准规则，
    // 与存档时同一套。
    let elapsed = rule
      .get_untracked()
      .duration_ms()
      .saturating_sub((saved.end_at_ms - now_ms()).max(0));
    store.started_ms.set(now_ms() - elapsed);
    resume_open.set(false);
    pending.set(None);
  });
  let on_restart = Callback::new(move |()| {
    store::clear_exam(bank.get_untracked(), version.get_untracked().as_deref());
    let all = bank_all.get_untracked();
    let picked = pick_paper(
      &all,
      bank.get_untracked(),
      weak.get_untracked(),
      weighted.get_untracked(),
      custom_paper.get_untracked().as_ref(),
    );
    begin.run((Arc::new(picked), rule.get_untracked()));
    resume_open.set(false);
    pending.set(None);
  });

  let at_start = Signal::derive(move || store.index.get() == 0);
  let at_end = Signal::derive(move || store.index.get() + 1 >= store.len());

  let content = move || {
    if loading.get() {
      if crate::kit::is_modern() {
        return view! {
          <crate::kit_modern::ModernLoading
            label=Signal::derive(move || t("exam.loading-questions-u-2026"))
          />
        }
        .into_any();
      }
      return view! { <PageLoading label=Signal::derive(move || t("exam.loading-questions-u-2026")) /> }
        .into_any();
    }
    if store.questions.with(|q| q.is_empty()) {
      // 「题库里没有题」是**空态**，不是错误：`role="alert"` 会让读屏把它当紧急告警念出来，
      // 而这时用户没有任何操作失败（见 `docs/ui/modern.md` §6）。
      return view! {
        <PageContainer class="space-y-0">
          <crate::components::common::EmptyState
            title=Signal::derive(move || t("exam.question-bank-unavailable-or"))
          />
        </PageContainer>
      }
      .into_any();
    }
    // 与练习页同一口径：首屏不播「推题」动画，第一次换题之后才允许。
    let settled = RwSignal::new(false);
    Effect::new(move |prev: Option<Option<usize>>| {
      let cur = store.current().map(|(i, _)| i);
      if prev.flatten().is_some_and(|p| Some(p) != cur) {
        settled.set(true);
      }
      cur
    });
    // 现代风下收起底部 dock、换底部留白：版式依赖它，所以用属性而不是 `:has()`（见 `page_mode.rs`）。
    crate::kit_modern::use_page_mode("exam");
    let modern = crate::kit::is_modern_at_mount();
    let reporting = Signal::derive(move || store.finished.get() && report_open.get());
    let open_submit = Callback::new(move |()| confirm_open.set(true));
    // 设计板题卡头部：左「Q 25 / 040 · 交卷前不显示对错」，右「A 类 · 单选」。
    let head_lead = Signal::derive(move || {
      store
        .current()
        .map(|(i, _)| {
          format!(
            "{} {:02} / {:03} · {}",
            t("learning.rig-q"),
            i + 1,
            store.len(),
            t("exam.no-instant-grade")
          )
        })
        .unwrap_or_default()
    });
    let head_meta = Signal::derive(move || {
      store
        .current()
        .map(|(_, q)| {
          format!(
            "{} · {}",
            bank_class(bank.get().as_str()),
            t(q.kind.label())
          )
        })
        .unwrap_or_default()
    });
    let selected_hint = Signal::derive(move || t("exam.locked-can-change"));

    let question_area = move || {
      store
        .current()
        .map(|(i, q)| {
          let finished = store.finished;
          let expl = q.clone();
          let check_q = q.clone();
          let wrong_key = q.answer_key(i);
          let p_code = q.p_code().map(str::to_owned);
          let bank_val = bank.get_untracked();
          view! {
            <QuestionCard
              index=i
              total=store.len()
              question=q
              selected=selected
              on_change=set_answer
              show_answer=finished
              read_only=finished
              reveal_unanswered=true
              head_lead=modern.then_some(head_lead)
              head_meta=modern.then_some(head_meta)
              selected_hint=modern.then_some(selected_hint)
              explanation=Some(Signal::stored(expl.explanation.clone()))
              show_explanation=Some(show_explanation.into())
              // 设计板题卡内的键位行：交卷前不判分，切题只有键盘。
              foot=modern
                .then(|| {
                  ViewFn::from(move || {
                    view! {
                      {move || {
                        (!finished.get())
                          .then(|| {
                            view! {
                              <div class="md-exam-keys">
                                <span class="md-kbd" aria-hidden="true">"←"</span>
                                <span class="md-kbd" aria-hidden="true">"→"</span>
                                <span class="md-label">
                                  {move || t("exam.keys-switch-no-grade")}
                                </span>
                              </div>
                            }
                          })
                      }}
                    }
                  })
                })
            />
            // 现代风的判分结果卡与题卡同属一个组件；像素风沿用可折叠的旧解析卡。
            {move || {
              (!modern && finished.get() && show_explanation.get())
                .then(|| view! { <ExplanationCard explanation=expl.explanation.clone() /> })
            }}
            {move || {
              if !finished.get() {
                return ().into_any();
              }
              let wrong = store.answers.with(|a| {
                a.get(&wrong_key)
                  .is_some_and(|ans| !ans.is_empty() && !check_q.is_answer_correct(ans))
              });
              let Some(p) = p_code.as_ref() else {
                return ().into_any();
              };
              if !wrong {
                return ().into_any();
              }
              let href = format!("/practice?bank={}&sub={}", bank_val.as_str(), p);
              view! {
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-xs text-muted-foreground">{t("exam.this-question-was-answered")}</span>
                  <ButtonLink
                    href=href
                    variant=Variant::Outline
                    size=Size::Sm
                  >
                    {t("exam.practise-similar")}
                  </ButtonLink>
                </div>
              }
              .into_any()
            }}
          }
          .into_any()
        })
        .unwrap_or_else(|| ().into_any())
    };

    view! {
      // 现代风：整页套 `md-root`，字体/字号/行高才会切成现代那一套；
      // 不套的话，题卡之外的文字（胶囊、元信息）会回落到 body 的点阵字体。
      <div
        class=move || {
          if modern {
            let mut class = String::from("md-root md-exam");
            if settled.get() {
              class.push_str(" md-settled");
            }
            // 结算页不挂底栏：去掉考试页按底栏实测高度留的底部空白。
            if reporting.get() {
              class.push_str(" md-exam-report");
            }
            class
          } else {
            String::new()
          }
        }
        on:touchstart=swipe_start
        on:touchend=swipe_end
      >
        // 底部留白 = 底栏实测高度（`--fixed-bottom-h`，由 `ui::ScrollBar` 量所有
        // `[data-fixed-bottom]` 后写到根元素）+ 一行余量。以前写死 `pb-28`(112px)，
        // 而手机档底栏实测 140px（两行按钮），最后一行答题卡正被压住，滚到底也看不全。
        // 实测值随文案折行 / 安全区自动跟随，不写魔法数字。
        // 现代风的 `.md-exam` 自己已经按同一个变量留过（`06-polish.css`），这里只给像素风 ——
        // 两处都写会叠成两倍留白。
        <PageContainer class=if modern {
          // 设计板 `.s9-page--tight` 的块距是 12px（细条 → 双栏）。
          "py-6 space-y-3"
        } else {
          "py-6 space-y-4 pb-[calc(var(--fixed-bottom-h,7rem)+1rem)] animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal)"
        }>
        // 现代风不显示 Boss 舞台：RPG 隐喻属于像素风，同样的信息（进度 / 剩余时间）
        // 由现代页头与底栏承担，见 `docs/ui/decisions.md` §5。
        {move || {
          (!modern)
            .then(|| {
              view! {
                <BossStage
                  answered=answered
                  total=total
                  remaining=remaining
                  rule=rule
                  finished=store.finished
                  correct=Signal::derive(move || score.get().correct)
                />
              }
            })
        }}
        <ExamHeader
          percent=percent
          weak=weak
          version=version
          bank=bank
          rule=rule
          remaining=remaining
          finished=store.finished
          on_open_settings=Callback::new(move |()| settings_open.set(true))
          on_submit=open_submit
          on_open_report=Callback::new(move |()| report_open.set(true))
        />

        {if modern {
          view! {
            {move || {
              if reporting.get() {
                view! {
                  <crate::kit_modern::ModernExamReport
                    score=score
                    pass_line=Signal::derive(move || rule.get().pass)
                    deltas=deltas
                    elapsed_ms=elapsed_ms
                    wrong_count=wrong_count
                    weak=weak
                    retry_href=retry_href
                    on_back=Callback::new(move |()| report_open.set(false))
                    on_share=Callback::new(move |()| result_open.set(true))
                  />
                }
                  .into_any()
              } else {
                view! {
                  <div class="md-exam-cols">
                    <div class="md-exam-main">{move || question_area()}</div>
                    <div class="md-exam-side">
                      <crate::kit_modern::ModernExamInspector
                        questions=store.questions
                        answers=store.answers
                        flags=store.flags
                        finished=store.finished
                        current_index=store.index
                        jump_locked=strict
                        on_jump=Callback::new(move |i| store.jump(i))
                      />
                    </div>
                  </div>
                }
                  .into_any()
              }
            }}
          }
            .into_any()
        } else {
          view! {
            // 必须再包一层响应式闭包：`{question_area()}` 是静态调用，视图只建一次，
            // 跳题后题卡不会重建。
            {move || question_area()}
            // 像素风窄屏：答题卡直接铺在题卡下面（canvas「存储频道 · 答题卡」），桌面档仍用弹窗。
            <AnswerCardPanel
              class="lg:hidden"
              questions=store.questions
              answers=store.answers
              flags=store.flags
              finished=store.finished
              current_index=store.index
              jump_locked=strict
              on_jump=Callback::new(move |i| {
                if !strict.get_untracked() {
                  store.jump(i);
                }
              })
            />
          }
            .into_any()
        }}

        {move || {
          // 结算页整页都是读数，底栏的上一题 / 答题卡在这里没有落点。
          (!modern || !reporting.get())
            .then(|| {
              view! {
                <ExamBottomBar
                  answered=answered
                  total=total
                  flagged=flagged
                  is_flagged=is_flagged
                  finished=store.finished
                  at_start=at_start
                  at_end=at_end
                  strict=strict
                  remaining=remaining
                  rule=rule
                  on_prev=Callback::new(move |()| {
                    if !strict.get_untracked() {
                      store.prev();
                    }
                  })
                  on_next=Callback::new(move |()| store.next())
                  on_toggle_flag=on_toggle_flag
                  on_open_card=Callback::new(move |()| card_open.set(true))
                  on_submit=open_submit
                />
              }
            })
        }}
        </PageContainer>
      </div>
    }
    .into_any()
  };

  view! {
    <h1 class="sr-only">
      {move || {
        if custom.get() {
          t("exam.custom-paper")
        } else if weak.get() {
          t("exam.weak-area-exam")
        } else {
          t("shell.mock-exam")
        }
      }}
    </h1>
    {content}
    <ExamResultDialog
      open=result_open
      score=score
      pass_line=Signal::derive(move || rule.get().pass)
      deltas=deltas
      weak=weak
      wrong_count=wrong_count
      wrong_href=retry_href
      bank=bank
    />
    <AnswerCardSheet
      open=card_open
      questions=store.questions
      answers=store.answers
      flags=store.flags
      finished=store.finished
      filter=filter
      on_change_filter=Callback::new(move |f: AnswerCardFilter| {
        filter.set(f);
        storage::set(&keys::answer_card_filter(bank.get_untracked()), f.as_str());
      })
      on_jump=Callback::new(move |i| {
        if !strict.get_untracked() {
          store.jump(i);
        }
      })
      current_index=store.index
      jump_locked=strict
    />
    <ExamSubmitConfirmDialog
      open=confirm_open
      on_confirm=Callback::new(move |()| {
        confirm_open.set(false);
        submit();
      })
      total=total
      answered=answered
      flagged=flagged
    />
    <ExamSettingsDialog
      open=settings_open
      show_explanation=show_explanation
      on_change_show_explanation=Callback::new(move |v: bool| {
        show_explanation.set(v);
        storage::set(&keys::exam_show_explanation(bank.get_untracked()), if v { "1" } else { "0" });
      })
      weighted=weighted
      on_change_weighted=Callback::new(move |v: bool| {
        weighted.set(v);
        storage::set("exam:weighted", if v { "1" } else { "0" });
      })
      strict=strict
      on_change_strict=Callback::new(move |v: bool| {
        strict.set(v);
        storage::set("exam:strict", if v { "1" } else { "0" });
      })
    />
    <CustomPaperDialog
      open=custom_open
      on_confirm=Callback::new(move |p: CustomPaper| custom_paper.set(Some(p)))
    />
    <ExamResumeDialog
      open=resume_open
      expires_in_ms=Signal::derive(move || {
        remaining.track();
        pending.with(|p| p.as_ref().map_or(0, |s| (s.end_at_ms - now_ms()).max(0)))
      })
      answered=Signal::derive(move || pending.with(|p| p.as_ref().map_or(0, ExamSavedState::answered)))
      total=Signal::derive(move || pending.with(|p| p.as_ref().map(|s| s.total)).unwrap_or_else(|| store.len()))
      on_resume=on_resume
      on_restart=on_restart
    />
    <MessageDialog open=error_open title="exam.load-failed" description=error_text confirm_text="exam.ok" />
    <RulesWalkthroughDialog
      open=rules_open
      on_confirm=Callback::new(move |()| {
        if let Some((picked, r)) = pending_start.get_value() {
          pending_start.set_value(None);
          store.start(picked, r);
        }
      })
    />
    <ShortcutHelpDialog open=help_open />
  }
}
