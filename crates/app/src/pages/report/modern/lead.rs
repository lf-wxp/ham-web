//! 封面导语：把八项读数拼成一句话，先给结论；全零时补一句「还没有记录」。
//!
//! 句子的语序与标点由译文决定（`tf_parts` 切开父句，子句各带一个数量词条）；
//! 每个数字单独走 `tp_around` / `tf_around`，数字用等宽加粗（设计板 `<b class="s9-mono">`），
//! 英文 / 西语的单复数跟着数量走，不把中文语序写死在 Rust 里。

use leptos::prelude::*;

use crate::i18n::{t, tf, tf_around, tf_parts, tp_around};
use crate::share_score::ReportData;

/// 封面导语。
#[component]
pub(super) fn ReportLead(
  report: Memo<ReportData>,
  /// 当前统计范围的展示名（「全部」为 `None`）：父模块派生一次，这里不重复算。
  scope_name: Signal<Option<String>>,
) -> impl IntoView {
  let lead = move || {
    let d = report.get();
    let parts = tf_parts("learning.report-lead");
    let part = |i: usize| parts.get(i).cloned().unwrap_or_default();
    // 无作答时正确率写 `—`：`0%` 会被读成「一题没对」，而这里其实是「还没练过」。
    let percent = if d.answered > 0 {
      tf("common.percent", &[&d.correct_rate.to_string()])
    } else {
      "—".to_owned()
    };
    let streak = u32::try_from(d.streak).unwrap_or(u32::MAX);
    let log_count = u32::try_from(d.log_count).unwrap_or(u32::MAX);
    let dxcc = u32::try_from(d.dxcc_count).unwrap_or(u32::MAX);
    let (answered_before, answered_after) = tp_around("learning.report-lead-answered", d.answered);
    let (accuracy_before, accuracy_after) = tf_around("learning.report-lead-accuracy");
    let (streak_before, streak_after) = tp_around("learning.weekly-lead-streak", streak);
    let (qso_before, qso_after) = tp_around("learning.report-lead-qsos", log_count);
    let (dxcc_before, dxcc_after) = tp_around("learning.report-lead-dxcc", dxcc);

    // 通联两项跟随统计范围、学习读数是累计值：范围不是「全部」时在导语下点名，
    // 免得封面上的「通联记录 N 条」被读成全部日志。
    let scoped_name = scope_name.get();
    view! {
      <p class="md-report-lead">
        {part(0)}{answered_before}<b>{d.answered}</b>{answered_after}
        {part(1)}{accuracy_before}<b>{percent}</b>{accuracy_after}
        {part(2)}{streak_before}<b>{d.streak}</b>{streak_after}
        {part(3)}{qso_before}<b>{d.log_count}</b>{qso_after}
        {part(4)}{dxcc_before}<b>{d.dxcc_count}</b>{dxcc_after}{part(5)}
      </p>
      {scoped_name
        .map(|name| {
          view! {
            <p class="md-report-lead-scope">
              {move || tf("learning.report-lead-scope", &[&name])}
            </p>
          }
        })}
      {d
        .is_empty()
        .then(|| {
          view! {
            <p class="md-report-lead-empty">{move || t("learning.report-lead-empty")}</p>
          }
        })}
    }
    .into_any()
  };

  view! { <div class="md-report-masthead">{lead}</div> }
}
