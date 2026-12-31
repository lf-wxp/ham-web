//! 输出屏已生成态：3 格读数（通联 / 自报分数 / 文件行数）+ 带行号的代码区 + 脚注。
//!
//! 代码区是 `role="region" tabindex="0"` 的仪器屏（等宽、按行类型着色、超宽自滚）；
//! 长日志会写出上千行 QSO，首帧只建前 60 行，之后逐帧补 120 行（`grow_cap`），
//! 按首行号键控批次，批内按行号键控；新增批次不重新比较前面所有行。

use std::sync::Arc;

use ham_web_core::contest::CabrilloOutput;
use leptos::prelude::*;

use super::labels::{code_aria_text, count_unit, result_foot_text};
use super::output_line::CbOutputLine;
use crate::i18n::t;

/// 首帧先建的行数。
const FIRST_LINES: usize = 60;
/// 之后每帧补的行数。
const LINE_STEP: usize = 120;

#[component]
pub(super) fn CbResultOutput(output: Arc<CabrilloOutput>) -> impl IntoView {
  let file = format!("{}.cbr", output.contest_id);
  let qsos = output.qsos;
  let total = output.score.total;
  let line_count = output.line_count();
  let snapshot = StoredValue::new(output);

  // 第一批从 0 开始，后续批次从 60、180、300… 开始，末批以快照实际行数为界。
  let cap = RwSignal::new(FIRST_LINES);
  if line_count > FIRST_LINES {
    crate::after_paint::grow_cap(cap, LINE_STEP, move || line_count);
  }
  let batches =
    move || std::iter::once(0).chain((FIRST_LINES..line_count.min(cap.get())).step_by(LINE_STEP));
  let row = move |index: usize| {
    let text = snapshot.with_value(|out| out.line(index).unwrap_or_default().to_owned());
    view! { <CbOutputLine index=index text=text /> }
  };
  let batch = move |start: usize| {
    let end = line_count.min(if start == 0 {
      FIRST_LINES
    } else {
      start + LINE_STEP
    });
    view! { <For each=move || start..end key=|index| *index children=row /> }
  };

  view! {
    <div class="md-cb-result">
      <div class="md-cb-readout" role="group" aria-label=move || t("knowledge.cb-output-readout-aria")>
        <div class="md-cb-readout-cell">
          <span>{move || t("contest.analysis-qsos")}</span>
          <b class="md-mono">{qsos}</b>
          <i>{move || count_unit("exam.formula-item-count", qsos)}</i>
        </div>
        <div class="md-cb-readout-cell" data-tone="accent">
          <span>{move || t("knowledge.cb-readout-score")}</span>
          <b class="md-mono">{total}</b>
          <i>"CLAIMED-SCORE"</i>
        </div>
        <div class="md-cb-readout-cell">
          <span>{move || t("knowledge.cb-readout-lines")}</span>
          <b class="md-mono">{line_count}</b>
          <i>{move || count_unit("common.lines", line_count)}</i>
        </div>
      </div>
      <div
        class="md-cb-code"
        role="region"
        tabindex="0"
        aria-label=move || code_aria_text(&file)
      >
        <For each=batches key=|start| *start children=batch />
      </div>
      <div class="md-cb-result-foot">
        <span>{move || result_foot_text(qsos)}</span>
      </div>
    </div>
  }
}
