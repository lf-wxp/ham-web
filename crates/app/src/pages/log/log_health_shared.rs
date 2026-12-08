//! 日志体检的两套皮肤共用的那一半：种类标题、明细行文案，以及「修正」按钮的行为。
//!
//! 像素风（`log_health_panel`）与现代风（`modern::health_panel`）只剩 DOM 不同；
//! 判定在 `ham_web_core::log_health`，文案与落库（含「合并重复项」前的二次确认）只在这里写一遍，
//! 改一边不会漏另一边。

use ham_web_core::log_health::{HealthReport, Issue, IssueKind, apply_fix};
use leptos::prelude::*;

use crate::data::kt;
use crate::i18n::tf;

use super::LogStore;

/// 每类问题最多列几条明细（再多只报总数）。
pub(super) const MAX_ROWS: usize = 5;

/// 种类标题（带条数）。
pub(super) fn kind_title(kind: IssueKind, count: usize) -> String {
  let n = count.to_string();
  let args: &[&str] = &[&n];
  match kind {
    IssueKind::Duplicate => tf("log.health-duplicate", args),
    IssueKind::FrequencyOutOfBand => tf("log.health-frequency-out-of-band", args),
    IssueKind::BandMismatch => tf("log.health-band-mismatch", args),
    IssueKind::ModeOutOfSegment => tf("log.health-mode-out-of-segment", args),
    IssueKind::TimeInFuture => tf("log.health-time-in-future", args),
    IssueKind::InvalidDateTime => tf("log.health-invalid-datetime", args),
    IssueKind::InvalidGrid => tf("log.health-invalid-grid", args),
    IssueKind::MissingGrid => tf("log.health-missing-grid", args),
    IssueKind::SuspiciousPrefix => tf("log.health-suspicious-prefix", args),
  }
}

/// 补充值：模式子段那一条带的是知识库正文（中文），要先按当前语言翻一遍。
///
/// 形态是 `频率区间 · 子段文案`（见 `log_health::check_entry`，用中点分隔是为了避免
/// 子段文案自带的括号被套两层）。整串查不到译文 —— 词典按中文原文存，而区间是行内
/// 数据 —— 所以拆开只译后半段；其余种类的补充值（原值、推出来的波段、条数）保持原样。
fn localized_extra(extra: &str) -> String {
  match extra.split_once(" · ") {
    Some((range, text)) => format!("{range} · {}", kt(text)),
    None => kt(extra).to_owned(),
  }
}

/// 一条明细：`呼号 · 日期 时间 · 波段 模式`，后面按需接补充值。
pub(super) fn issue_line(issue: &Issue) -> String {
  let line = tf(
    "log.health-line",
    &[
      &issue.callsign,
      &issue.date,
      &issue.time,
      &issue.band,
      &issue.mode,
    ],
  );
  match issue.extra.as_deref() {
    Some(extra) if issue.kind == IssueKind::Duplicate => tf(
      "log.health-duplicate-detail",
      &[&line, &localized_extra(extra)],
    ),
    Some(extra) => tf("log.health-detail", &[&line, &localized_extra(extra)]),
    None => line,
  }
}

/// 接好「按类修正」与「全部修正」两个回调（在组件体里调用一次）。
///
/// 修正按钮读的是点击那一刻的报告（`with_untracked`），逐条应用后一条都没改就不落库。
pub(super) fn use_health_fixes(
  store: LogStore,
  report: Memo<HealthReport>,
) -> (Callback<IssueKind>, Callback<()>) {
  let logbook = store.logbook;

  // 逐条应用，返回改动数；一条都没改就不落库。
  let run = move |issues: &[Issue]| -> usize {
    let mut changed = 0;
    logbook.update(|lb| {
      for issue in issues {
        changed += apply_fix(&mut lb.entries, issue);
      }
    });
    if changed > 0 {
      store.persist();
    }
    changed
  };

  let fix_kind = Callback::new(move |kind: IssueKind| {
    let issues: Vec<Issue> = report.with_untracked(|r| {
      r.issues
        .iter()
        .filter(|i| i.kind == kind && i.fix.is_some())
        .cloned()
        .collect()
    });
    if issues.is_empty() {
      return;
    }
    // 合并重复项是这里唯一的破坏性操作（会删记录），先问一句。
    if kind == IssueKind::Duplicate {
      crate::ui::confirm(
        tf("log.health-merge-confirm", &[&issues.len().to_string()]),
        "",
        tf("log.health-fix-kind", &[&issues.len().to_string()]),
        crate::ui::ConfirmTone::Danger,
        Callback::new(move |_| {
          let changed = run(&issues);
          crate::ui::push_success(tf("log.health-fixed", &[&changed.to_string()]));
        }),
      );
      return;
    }
    let changed = run(&issues);
    crate::ui::push_success(tf("log.health-fixed", &[&changed.to_string()]));
  });

  let fix_all = Callback::new(move |()| {
    let issues: Vec<Issue> = report.with_untracked(|r| {
      r.issues
        .iter()
        .filter(|i| i.fix.is_some())
        .cloned()
        .collect()
    });
    if issues.is_empty() {
      return;
    }
    crate::ui::confirm(
      tf("log.health-fix-all-confirm", &[&issues.len().to_string()]),
      "",
      tf("log.health-fix-all", &[&issues.len().to_string()]),
      crate::ui::ConfirmTone::Normal,
      Callback::new(move |_| {
        let changed = run(&issues);
        crate::ui::push_success(tf("log.health-fixed", &[&changed.to_string()]));
      }),
    );
  });

  (fix_kind, fix_all)
}
