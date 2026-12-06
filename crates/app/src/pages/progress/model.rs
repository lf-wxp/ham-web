//! 学习统计页的数据装载与派生（两套皮肤共用）。
//!
//! 这里只做「读本地存档 → 一次算完」：读数、日历热力图、7 日柱、模拟考汇总与成就判定
//! 都从这一份 [`Loaded`] 派生，避免各面板各读一遍存储。大对象（统计 / 每日记录 / 考试历史）
//! 用 `Arc` 共享，面板拿到的是引用计数而不是整份拷贝。纯逻辑（分类正确率、日历范围、
//! 通过判定）在 `ham-web-core`，这里不重复实现。

use std::sync::Arc;

use ham_web_core::Bank;
use ham_web_core::achievements::{AchStats, unlocked};
use ham_web_core::daily_challenge::DailyResults;
use ham_web_core::exam_history::{ExamRecord, ExamSummary, summarize};
use ham_web_core::mistake_book::StudyStats;
use ham_web_core::most_wanted::WANTED_ENTITIES;
use ham_web_core::study_plan::DailyLog;
use leptos::prelude::*;
use leptos::task::spawn_local;
use serde::Deserialize;

use crate::util::storage;
use crate::{achievements, data, exam_history, store, study};

/// 打卡状态（精简）：只取连续天数。
#[derive(Deserialize, Clone, Copy, Default)]
struct CheckinLite {
  #[serde(default)]
  streak: usize,
}

/// 页面顶部的读数汇总。
#[derive(Clone, Copy, Default)]
pub(super) struct Summary {
  pub answered: usize,
  /// 正确率（0–100）。
  pub accuracy: f64,
  pub streak: usize,
  /// 历史最长连续作答天数（至少等于当前连续打卡；受每日记录保留期限制）。
  pub best_streak: usize,
  /// 常规（非薄弱组卷）模拟考次数。
  pub exam_count: usize,
  /// 其中及格次数。
  pub exam_passed: usize,
  pub due: usize,
  pub mistakes: usize,
  pub bookmarks: usize,
  pub log_count: usize,
  pub grid_count: usize,
  pub dxcc_done: usize,
  pub dxcc_total: usize,
  pub total_minutes: usize,
}

/// 成就判定里与题库覆盖率无关的输入：装载时算一次，覆盖率晚到时 Memo 只重算覆盖率那一项。
#[derive(Clone, Copy)]
struct AchInputs {
  total_correct: u32,
  streak: usize,
  exam_passed: bool,
  exam_perfect: bool,
  challenge_count: usize,
  dxcc_count: usize,
  log_count: usize,
  grid_count: usize,
  contest_count: usize,
  bookmarks: usize,
  koch_mastered: bool,
}

/// 一次装载的全部本地数据。`Clone` 只复制引用计数。
#[derive(Clone)]
pub(super) struct Loaded {
  pub summary: Summary,
  pub stats: Arc<StudyStats>,
  pub daily: Arc<DailyLog>,
  pub exam_records: Arc<Vec<ExamRecord>>,
  pub exam_summary: ExamSummary,
  pub main_bank: Option<Bank>,
  /// 每个题库各自的待复习错题数（备考计划按所选类别统计今日复习量）。
  due_by_bank: [(Bank, usize); 3],
  ach: AchInputs,
}

impl Loaded {
  /// 某题库的待复习错题数。
  #[must_use]
  pub fn due_in(&self, bank: Bank) -> usize {
    self
      .due_by_bank
      .iter()
      .find(|(b, _)| *b == bank)
      .map_or(0, |(_, n)| *n)
  }
}

/// 读本地存档并派生读数。只调一次（页面挂载时）。
pub(super) fn load() -> Loaded {
  let checkin: CheckinLite = storage::get_json("daily-checkin").unwrap_or_default();
  let book = study::load_book();
  let stats = Arc::new(study::load_stats());
  let daily = Arc::new(study::load_daily());
  let exam_records = Arc::new(exam_history::load());
  let exam_summary = summarize(&exam_records);
  let log = achievements::log_summary();
  let done: Vec<String> = storage::get_json("dxcc_wanted_done").unwrap_or_default();
  let dxcc_done = WANTED_ENTITIES
    .iter()
    .filter(|(p, _, _)| done.iter().any(|x| x.as_str() == *p) || log.logged.contains(*p))
    .count();
  let now = crate::util::now_ms();
  let answered = stats.total.answered as usize;
  let correct = stats.total.correct as usize;
  let total_minutes = (daily.days.values().map(|t| t.duration_ms).sum::<u64>() / 60_000) as usize;
  let bookmarks = store::load_bookmarks().len();
  let summary = Summary {
    answered,
    accuracy: ham_web_core::category_stats::percent_of(correct, answered),
    streak: checkin.streak,
    best_streak: daily.longest_streak().max(checkin.streak),
    exam_count: exam_summary.count,
    exam_passed: exam_summary.passed,
    due: book.due_count(now),
    mistakes: book.records.len(),
    bookmarks,
    log_count: log.log_count,
    grid_count: log.grid_count,
    dxcc_done,
    dxcc_total: WANTED_ENTITIES.len(),
    total_minutes,
  };
  let ach = AchInputs {
    total_correct: stats.total.correct,
    streak: checkin.streak,
    exam_passed: exam_summary.passed > 0,
    exam_perfect: exam_summary.perfect,
    challenge_count: storage::get_json::<DailyResults>("daily-challenge")
      .map_or(0, |r| r.days.len()),
    dxcc_count: dxcc_done,
    log_count: log.log_count,
    grid_count: log.grid_count,
    contest_count: log.contest_count,
    bookmarks,
    koch_mastered: achievements::koch_mastered(),
  };
  let main_bank = stats.main_bank();
  Loaded {
    summary,
    stats,
    daily,
    exam_records,
    exam_summary,
    main_bank,
    due_by_bank: Bank::ALL.map(|b| (b, book.due_in_bank(b, now))),
    ach,
  }
}

/// 题库覆盖率的加载状态：各题库并行加载，先到先显示，失败的记下是哪几个题库。
#[derive(Clone, PartialEq, Default)]
pub(super) struct CoverageState {
  /// （题库，做过的题数，总题数），按 A / B / C 排序。
  pub rows: Vec<(Bank, usize, usize)>,
  /// 加载失败的题库；重试只重载这几个，已成功的行原样保留。
  pub failed: Vec<Bank>,
  /// 还没回来的题库数。
  pub pending: usize,
}

impl CoverageState {
  /// 还在加载且一个结果都没有。
  #[must_use]
  pub fn is_loading(&self) -> bool {
    self.pending > 0 && self.rows.is_empty()
  }

  /// 全部返回后仍有题库没加载出来。
  #[must_use]
  pub fn has_failed(&self) -> bool {
    self.pending == 0 && !self.failed.is_empty()
  }
}

/// 题库覆盖率：最新版题库中做过的题数 / 总题数。`Copy`，可直接传给各面板。
#[derive(Clone, Copy)]
pub(super) struct Coverage {
  state: RwSignal<CoverageState>,
  stats: StoredValue<Arc<StudyStats>>,
}

impl Coverage {
  /// 创建并立刻开始加载全部题库。
  pub fn new(stats: Arc<StudyStats>) -> Self {
    let this = Self {
      state: RwSignal::new(CoverageState {
        pending: Bank::ALL.len(),
        ..CoverageState::default()
      }),
      stats: StoredValue::new(stats),
    };
    this.load(Bank::ALL.to_vec());
    this
  }

  /// 当前状态（`.with` 借用，不克隆）。
  pub fn with<R>(&self, f: impl FnOnce(&CoverageState) -> R) -> R {
    self.state.with(f)
  }

  /// 只重试失败的题库：已成功的行保留（覆盖率成就与面板不会闪回「加载中」）。
  /// 已经在加载、或没有失败项时忽略，避免两轮结果互相串进同一份状态。
  pub fn reload(self) {
    let Some(todo) = self.state.try_update(|s| {
      if s.pending > 0 || s.failed.is_empty() {
        return Vec::new();
      }
      let todo = std::mem::take(&mut s.failed);
      s.pending = todo.len();
      todo
    }) else {
      return;
    };
    if !todo.is_empty() {
      self.load(todo);
    }
  }

  /// 并行加载 `banks`；调用方已把 `pending` 设为 `banks.len()`。
  fn load(self, banks: Vec<Bank>) {
    for bank in banks {
      let stats = self.stats.get_value();
      spawn_local(async move {
        let loaded = data::load_bank(None, bank, false).await;
        if let Err(e) = &loaded {
          web_sys::console::error_1(&format!("[progress] 题库 {bank} 覆盖率加载失败：{e}").into());
        }
        self.state.try_update(|s| {
          s.pending = s.pending.saturating_sub(1);
          match loaded {
            Ok(qs) => {
              let covered = stats
                .bank(bank)
                .map_or(0, |bs| bs.covered_keys(&data::bank_question_keys(&qs)));
              s.rows.push((bank, covered, qs.len()));
              s.rows.sort_by_key(|(b, _, _)| *b);
            }
            Err(_) => s.failed.push(bank),
          }
        });
      });
    }
  }

  /// 某题库还没做过的题数；该题库没加载出来时为 `None`。
  #[must_use]
  pub fn unseen(&self, bank: Bank) -> Option<usize> {
    self.state.with(|s| {
      s.rows
        .iter()
        .find(|(b, _, _)| *b == bank)
        .map(|(_, covered, total)| total.saturating_sub(*covered))
    })
  }

  /// 该题库是否确定加载失败（全部返回后仍没有结果）。
  #[must_use]
  pub fn failed_for(&self, bank: Bank) -> bool {
    self
      .state
      .with(|s| s.has_failed() && s.failed.contains(&bank))
  }
}

/// 已解锁成就（按 `ACHIEVEMENTS` 顺序）。覆盖率晚到时 Memo 自动重算，其余输入已在装载时算好。
pub(super) fn unlocked_signal(loaded: &Loaded, coverage: Coverage) -> Memo<Vec<&'static str>> {
  let ach = loaded.ach;
  Memo::new(move |_| {
    let covs: Vec<f64> = coverage.with(|s| {
      s.rows
        .iter()
        .map(|(_, c, t)| *c as f64 / (*t).max(1) as f64)
        .collect()
    });
    unlocked(&AchStats {
      total_correct: ach.total_correct,
      coverages: &covs,
      streak: ach.streak,
      exam_passed: ach.exam_passed,
      exam_perfect: ach.exam_perfect,
      challenge_count: ach.challenge_count,
      dxcc_count: ach.dxcc_count,
      log_count: ach.log_count,
      grid_count: ach.grid_count,
      contest_count: ach.contest_count,
      bookmarks: ach.bookmarks,
      koch_mastered: ach.koch_mastered,
    })
  })
}

/// 「最近 N 天」的作答量（含 0 题的日子），供柱图使用。
pub(super) fn recent_counts(daily: &DailyLog, today: &str, days: usize) -> Vec<(String, u32)> {
  daily
    .recent(today, days)
    .into_iter()
    .map(|(day, t)| (day, t.answered))
    .collect()
}
