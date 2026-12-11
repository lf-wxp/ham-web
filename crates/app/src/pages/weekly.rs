//! 学习周报：近两周作答趋势、新题 / 复习占比、连续打卡与薄弱分类回顾。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_weekly` 落成「周报值机台」
//! （读数带 → 趋势 / 薄弱 → 模拟考 / 分享），像素风保留原来的卡片列表。
//! 数据只在这里读一次：核心的 [`WeeklyReport`] 负责窗口与派生读数，
//! 两套皮肤共用同一份结果与同一组分享回调。

mod modern;
mod pixel;
mod share;

use ham_web_core::Bank;
use ham_web_core::exam_history::{ExamRecord, regular};
use ham_web_core::weekly_report::WeeklyReport;
use leptos::prelude::*;

use crate::study;
use crate::util::{local_today, set_title};

use share::WeeklyShare;

/// 最薄弱分类的只读快照（分类名保留中文原文，渲染时再按语言反查）。
#[derive(Debug, Clone)]
struct Weakest {
  key: String,
  name: String,
  rate: f64,
  answered: u32,
}

/// 两套皮肤共用的周报数据。
#[derive(Clone)]
struct WeeklyData {
  today: String,
  report: WeeklyReport,
  weakest: Option<Weakest>,
  main_bank: Option<Bank>,
  mistakes: usize,
  exams: Vec<ExamRecord>,
}

/// 学习周报页。
#[component]
pub fn WeeklyPage() -> impl IntoView {
  set_title("shell.weekly-report");

  let today = local_today();
  let daily = study::load_daily();
  let report = WeeklyReport::build(&daily, &today);

  let stats = study::load_stats();
  let book = study::load_book();
  let history = crate::exam_history::load();

  // 薄弱分类：累计口径，作答 ≥5 题的一级分类里正确率最低的一个；分类名缺失时回退 key。
  let weakest = stats.total.weakest(5).map(|(key, t)| Weakest {
    key: key.to_owned(),
    name: ham_web_core::categories::top_category(key)
      .map_or_else(|| key.to_owned(), |c| c.name.to_owned()),
    rate: t.rate().map_or(0.0, |r| r * 100.0),
    answered: t.answered,
  });
  let main_bank = stats.main_bank();

  // 最近 5 次常规卷（薄弱组卷与题库不可解析的旧记录不进列表），按时间正序展示。
  let regulars: Vec<&ExamRecord> = regular(&history).collect();
  let mut exams: Vec<ExamRecord> = regulars.into_iter().rev().take(5).cloned().collect();
  exams.reverse();

  let data = WeeklyData {
    today,
    report,
    weakest,
    main_bank,
    mistakes: book.records.len(),
    exams,
  };
  let actions = WeeklyShare::new(&data);

  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernWeekly data actions /> }.into_any();
  }
  view! { <pixel::PixelWeekly data actions /> }.into_any()
}
