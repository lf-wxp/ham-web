//! 记分带：`点数 × 系数 = 自报分数` 算式 + 记分概念原文 + 2×2 读数 + 口径脚注。
//!
//! 读数由 `sample_score()` 派生（4 条样例通联 × 1 分 × 3 个分区 = 12），是读法样例，
//! 不是 logbook 实测；`CLAIMED-SCORE` 的行号由 `claimed_score_line_no()` 给出。

use ham_web_core::cabrillo::{CABRILLO_CONCEPTS, sample_score};
use leptos::prelude::*;

use super::SCORE_ID;
use super::labels::{SAMPLE_SCORE_CELLS, score_note_text};
use crate::i18n::t;

#[component]
pub(super) fn CbScoreBand() -> impl IntoView {
  let score = sample_score();
  let cells = [score.qsos, score.points, score.mults, score.total];

  view! {
    <div class="md-cb-score" id=SCORE_ID tabindex="-1" role="group" aria-labelledby="cb-score-kicker">
      <div class="md-cb-score-main">
        <span class="md-cb-score-kicker md-mono" id="cb-score-kicker">
          {move || t("knowledge.cb-score-kicker")}
        </span>
        <div class="md-cb-score-eq">
          <b class="md-mono">{score.points}</b>
          <span>{move || t("contest.points")}</span>
          <i aria-hidden="true">"×"</i>
          <b class="md-mono">{score.mults}</b>
          <span>{move || t("knowledge.cb-score-mults")}</span>
          <i aria-hidden="true">"="</i>
          <b class="md-cb-score-total md-mono">{score.total}</b>
          <span>{move || t("knowledge.cb-readout-score")}</span>
        </div>
        <p>{move || crate::data::core_text_tracked(CABRILLO_CONCEPTS[3].1)}</p>
      </div>
      <div class="md-cb-score-cells">
        {SAMPLE_SCORE_CELLS
          .iter()
          .zip(cells)
          .enumerate()
          .map(|(index, (key, value))| {
            view! {
              <div data-tone=(index + 1 == SAMPLE_SCORE_CELLS.len()).then_some("accent")>
                <span>{move || t(key)}</span>
                <b class="md-mono">{value}</b>
              </div>
            }
          })
          .collect_view()}
      </div>
      <p class="md-cb-score-note">{move || score_note_text()}</p>
    </div>
  }
}
