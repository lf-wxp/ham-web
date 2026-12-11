//! 学习报告：汇总学习、错题、成就与通联统计，可导出 PNG 卡片。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_report` 落成「学习总账」
//! （封面导语 → 01 学习读数 → 02 通联统计 / 03 签发），像素风保留原来的卡片列表。
//! 八项读数只在这里读一次：两套皮肤与导出的卡片共用同一个 [`ReportData`]，
//! 不会出现「页面一个数、卡片另一个数」。
//!
//! 读取口径分两层：六项学习读数是累计值，进入页面时读一次、之后不再变（页面上的
//! 「—」空态、单位词形与数值始终来自同一份快照）；只有通联两项随统计范围重算，
//! 切范围不会重读 `localStorage` 与整本错题本。

mod modern;
mod pixel;

use leptos::prelude::*;
use serde::Deserialize;

use crate::i18n::t;
use crate::pages::log::{LogEntry, scoped_log_entries, stats_scope_active_name, use_stats_scope};
use crate::share_score::{ReportData, download, render_report_card};
use crate::util::{set_title, storage};
use crate::{achievements, store, study};

/// 打卡状态（精简）。
#[derive(Deserialize, Default)]
struct Checkin {
  #[serde(default)]
  streak: usize,
}

/// 六项学习读数（累计口径，与统计范围无关）；通联两项先填 0，由 [`with_log_readings`] 补上。
fn study_snapshot() -> ReportData {
  // 只读共享缓存里的 `.total`：`load_stats()` 会把整份统计 `Rc::unwrap_or_clone` 克隆一次。
  let (answered, correct) =
    study::stats_shared().map_or((0, 0), |s| (s.total.answered, s.total.correct));
  let correct_rate = if answered > 0 {
    (f64::from(correct) / f64::from(answered) * 100.0).round() as u32
  } else {
    0
  };
  let checkin: Checkin = storage::get_json("daily-checkin").unwrap_or_default();
  ReportData {
    answered,
    correct_rate,
    streak: checkin.streak,
    mistakes: study::load_book().records.len(),
    bookmarks: store::load_bookmarks().len(),
    achievements: achievements::unlocked_count(),
    log_count: 0,
    dxcc_count: 0,
    range: "learning.all-time",
  }
}

/// 在学习快照上补通联两项（按当前统计范围的通联条数与 DXCC 实体数）。
fn with_log_readings(base: ReportData, entries: &[LogEntry]) -> ReportData {
  let dxcc_count = ham_web_core::award_progress::AwardProgress::from_entries(entries)
    .dxcc
    .worked
    .len();
  ReportData {
    log_count: entries.len(),
    dxcc_count,
    ..base
  }
}

#[component]
pub fn ReportPage() -> impl IntoView {
  set_title("learning.study-report");

  // 通联两项按统计范围算（与日志页 / `/stats` / `/dxcc-map` 共用同一个范围）；
  // 导出的卡片与页面上看到的是同一组数字。
  let scope = use_stats_scope();
  let scoped = scoped_log_entries(scope);
  let base = study_snapshot();
  let report = Memo::new(move |_| scoped.with(|e| with_log_readings(base, e)));
  // 「当前范围」名只派生一次：导语、只读范围、签发说明与导出卡片共用同一份，
  // 每个子组件各建一个会各扫一遍日志（见 `stats_scope_active_name` 的文档）。
  let scope_name = stats_scope_active_name(scope);

  let export = Callback::new(move |()| {
    // 卡片渲染是同步的（几毫秒的 canvas 绘制）：原来「生成中」状态在同一回调里
    // 置位又复位，按钮永远等不到它，是个死状态，这里直接去掉。
    match render_report_card(
      &report.get_untracked(),
      scope_name.get_untracked().as_deref(),
    ) {
      Ok(data_url) => download(&data_url, "study-report.png"),
      Err(_) => crate::ui::push_error(t("log.rendering-failed-please-retry")),
    }
  });

  if crate::kit::is_modern_at_mount() {
    return view! {
      <modern::ModernReport
        report=report
        scope=scope
        scope_name=scope_name
        scoped=scoped
        export=export
      />
    }
    .into_any();
  }
  view! { <pixel::PixelReport report=report scope=scope scoped=scoped export=export /> }.into_any()
}
