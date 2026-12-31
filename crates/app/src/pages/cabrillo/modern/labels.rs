//! 页面文案映射与派生读数：把 core 的计数、样例与竞赛参数接到三语词条。
//!
//! 所有计数由 `ham_web_core::cabrillo` 与 `ham_web_core::contest` 的数组长度或
//! 派生函数给出（概念 4 / 要点 4 / 竞赛 15 / 头信息 16 / QSO 列 11 / 样例行 21）；
//! 样例记分取 `sample_score()`，不写死演示读数。

use ham_web_core::cabrillo::{
  CABRILLO_CONCEPTS, CABRILLO_QSO_COLUMNS, CABRILLO_SAMPLE_QSOS, CABRILLO_TIPS, CabrilloLineKind,
  QsoColTone, claimed_score_line_no, header_line_count, sample_line_count,
};
use ham_web_core::contest::{CONTESTS, ContestDef, Exch, Scoring};

use super::{ANATOMY_ID, HEADER_ID, QSO_ID, SCORE_ID};
use crate::i18n::{t, tf, tp, tp_around};

/// 概念卡对应的跳转目标（顺序与 `CABRILLO_CONCEPTS` 一致）。
pub(super) const CONCEPT_TARGETS: [&str; 4] = [ANATOMY_ID, HEADER_ID, QSO_ID, SCORE_ID];

/// 概念卡顶边的语气（Cabrillo / 头信息 / QSO 行 / 记分）。
pub(super) const CONCEPT_TONES: [&str; 4] = ["accent", "blue", "gold", "green"];

/// 头信息两列的分界：第 1 列放 01–10，第 2 列放 11–16。
pub(super) const HEADER_SPLIT: usize = 10;

/// 记分带的 4 格读数标签（通联 / 点数 / 系数 / 自报分数）；数量取数组长度。
pub(super) const SAMPLE_SCORE_CELLS: [&str; 4] = [
  "contest.analysis-qsos",
  "contest.points",
  "knowledge.cb-score-mults",
  "knowledge.cb-readout-score",
];

/// 两位编号（序号、行号、列号）。
pub(super) fn pad2(n: usize) -> String {
  format!("{n:02}")
}

/// 页头计数：`4 条格式概念 · 4 条提交要点 · 15 个竞赛 · 1 台生成器`。
pub(super) fn counts_text() -> String {
  let concepts = CABRILLO_CONCEPTS.len().to_string();
  let tips = CABRILLO_TIPS.len().to_string();
  let contests = CONTESTS.len().to_string();
  tf("knowledge.cb-counts", &[&concepts, &tips, &contests])
}

/// 页头样例注：`样例 QSO 行 · 11 列 · 最后一位是发射机`。
pub(super) fn head_sample_note_text() -> String {
  let cols = CABRILLO_QSO_COLUMNS.len().to_string();
  tf("knowledge.cb-head-sample-note", &[&cols])
}

/// 索引 01 计数：`15 个竞赛`。
pub(super) fn index_contests_text() -> String {
  tf(
    "knowledge.cb-index-count-contests",
    &[&CONTESTS.len().to_string()],
  )
}

/// 索引 02 计数：`4 条概念`（复用 `knowledge.aa-primer-meta`）。
pub(super) fn index_concepts_text() -> String {
  let concepts = CABRILLO_CONCEPTS.len();
  tp(
    "knowledge.aa-primer-meta",
    concepts,
    &[&concepts.to_string()],
  )
}

/// 索引 03 计数：`11 列`。
pub(super) fn index_cols_text() -> String {
  tf(
    "knowledge.cb-index-count-cols",
    &[&CABRILLO_QSO_COLUMNS.len().to_string()],
  )
}

/// 索引 04 计数：`4 项读数`。
pub(super) fn index_score_text() -> String {
  tf(
    "knowledge.cb-index-count-score",
    &[&SAMPLE_SCORE_CELLS.len().to_string()],
  )
}

/// 索引 05 计数：`4 步`（复用 `knowledge.dcm-step-count`）。
pub(super) fn index_steps_text() -> String {
  let steps = CABRILLO_TIPS.len();
  tp("knowledge.dcm-step-count", steps, &[&steps.to_string()])
}

/// 竞赛模式：`CW` / `SSB`，混合模式走 `contest.mixed`。
pub(super) fn contest_mode_text(def: &ContestDef) -> String {
  match def.mode {
    Some(mode) => mode.to_owned(),
    None => t("contest.mixed"),
  }
}

/// 记分规则短名：`分区 / 实体系数` 等。
pub(super) fn scoring_text(scoring: Scoring) -> String {
  t(match scoring {
    Scoring::CqWw => "knowledge.cb-scoring-cqww",
    Scoring::Wpx => "knowledge.cb-scoring-wpx",
    Scoring::ArrlDx => "knowledge.cb-scoring-arrldx",
    Scoring::Simple => "knowledge.cb-scoring-simple",
    Scoring::DxccPerBand => "knowledge.cb-scoring-dxcc",
    Scoring::ZoneMults => "knowledge.cb-scoring-zone",
  })
}

/// 交换名：`Exch::label()` 的中文原文经译文词典反转。
pub(super) fn exchange_text(exch: Exch) -> String {
  crate::data::core_text_tracked(exch.label())
}

/// 下载按钮下方的常驻说明：未生成写文件名，已生成写下载口径。
pub(super) fn action_note_text(contest_id: &str, ready: bool) -> String {
  if ready {
    tf("knowledge.cb-action-note-ready", &[contest_id])
  } else {
    tf("knowledge.cb-action-note-empty", &[contest_id])
  }
}

/// 输出屏状态：`未生成` / `已生成 · N 行`。
pub(super) fn output_state_text(ready: bool, lines: usize) -> String {
  if ready {
    tf("knowledge.cb-state-done", &[&lines.to_string()])
  } else {
    t("knowledge.cb-state-empty")
  }
}

/// 输出代码区的无障碍名：`CQ-WW-CW.cbr 的生成结果（可横向滚动）`。
pub(super) fn code_aria_text(file: &str) -> String {
  tf("knowledge.cb-code-aria", &[file])
}

/// 输出脚注：0 条 QSO 时说明只生成头信息与 END-OF-LOG，否则写排序 / 计分口径。
pub(super) fn result_foot_text(qsos: usize) -> String {
  if qsos == 0 {
    t("knowledge.cb-result-foot-zero")
  } else {
    t("knowledge.cb-result-foot")
  }
}

/// 数量词：把 `exam.formula-item-count` / `common.lines` 在数字后的量词部分摘出来
/// （`条` / `行`、`items` / `lines`），供大号读数旁的 `<i>` 使用。
pub(super) fn count_unit(key: &str, count: usize) -> String {
  let (_, after) = tp_around(key, count);
  after.trim().to_owned()
}

/// 文件剖面面板口径：`4 条概念 · 16 行头信息 · 11 列 QSO 行`。
pub(super) fn anatomy_meta_text() -> String {
  let concepts = CABRILLO_CONCEPTS.len().to_string();
  let header = header_line_count().to_string();
  let cols = CABRILLO_QSO_COLUMNS.len().to_string();
  tf("knowledge.cb-anatomy-meta", &[&concepts, &header, &cols])
}

/// 概念卡组的无障碍名：`4 条格式概念`。
pub(super) fn concepts_aria_text() -> String {
  tf(
    "knowledge.cb-concepts-aria",
    &[&CABRILLO_CONCEPTS.len().to_string()],
  )
}

/// 样例纸面的无障碍名：`Cabrillo 文件结构：16 行头信息、4 条 QSO 行、END-OF-LOG`。
pub(super) fn sheet_aria_text() -> String {
  tf(
    "knowledge.cb-sheet-aria",
    &[
      &header_line_count().to_string(),
      &CABRILLO_SAMPLE_QSOS.len().to_string(),
    ],
  )
}

/// 样例纸面顶栏：`21 行 · 4 条 QSO`。
pub(super) fn sheet_meta_text() -> String {
  tf(
    "knowledge.cb-sheet-meta",
    &[
      &sample_line_count().to_string(),
      &CABRILLO_SAMPLE_QSOS.len().to_string(),
    ],
  )
}

/// 头信息区段的英文微标：`HEADER · 16 LINES`。
pub(super) fn zone_header_en_text() -> String {
  tf(
    "knowledge.cb-zone-header-en",
    &[&header_line_count().to_string()],
  )
}

/// QSO 区段的英文微标：`QSO LINE · 11 COLUMNS`。
pub(super) fn zone_qso_en_text() -> String {
  tf(
    "knowledge.cb-zone-qso-en",
    &[&CABRILLO_QSO_COLUMNS.len().to_string()],
  )
}

/// 头信息第 1 列的无障碍名：`头信息第 1 至 10 行`。
pub(super) fn header_col1_aria_text() -> String {
  tf(
    "knowledge.cb-header-col1-aria",
    &[&HEADER_SPLIT.to_string()],
  )
}

/// 头信息第 2 列的无障碍名：`头信息第 11 至 16 行`。
pub(super) fn header_col2_aria_text() -> String {
  let from = (HEADER_SPLIT + 1).to_string();
  let to = header_line_count().to_string();
  tf("knowledge.cb-header-col2-aria", &[&from, &to])
}

/// QSO 列组的无障碍名：`QSO 行的 11 列`。
pub(super) fn qso_cols_aria_text() -> String {
  tf(
    "knowledge.cb-qso-cols-aria",
    &[&CABRILLO_QSO_COLUMNS.len().to_string()],
  )
}

/// 记分带脚注：`…CLAIMED-SCORE 写在第 11 行。`
pub(super) fn score_note_text() -> String {
  tf(
    "knowledge.cb-score-note",
    &[&claimed_score_line_no().to_string()],
  )
}

/// 提交动线面板口径：`4 步 · 只有第 1 步在页内`。
pub(super) fn flow_meta_text() -> String {
  tf(
    "knowledge.cb-flow-meta",
    &[&CABRILLO_TIPS.len().to_string()],
  )
}

/// 生成成功提示：`已生成 · CQ-WW-CW.cbr · 21 行`。
pub(super) fn toast_generated_text(contest_id: &str, lines: usize) -> String {
  tf(
    "knowledge.cb-toast-generated",
    &[&format!("{contest_id}.cbr"), &lines.to_string()],
  )
}

/// 换竞赛提示：`已切到 CQ WW DX CW · 输出已清空`。
pub(super) fn toast_switched_text(name: &'static str) -> String {
  tf(
    "knowledge.cb-toast-switched",
    &[&crate::data::core_text_tracked(name)],
  )
}

/// 行类别属性值（`file` / `meta` / `cat` / `score` / `station` / `qso`）。
pub(super) fn line_kind_attr(kind: CabrilloLineKind) -> &'static str {
  match kind {
    CabrilloLineKind::File => "file",
    CabrilloLineKind::Meta => "meta",
    CabrilloLineKind::Cat => "cat",
    CabrilloLineKind::Score => "score",
    CabrilloLineKind::Station => "station",
    CabrilloLineKind::Qso => "qso",
  }
}

/// QSO 列的语气属性值（`blue` / `accent` / `gold` / `muted`）。
pub(super) fn col_tone(tone: QsoColTone) -> &'static str {
  match tone {
    QsoColTone::Format => "blue",
    QsoColTone::Station => "accent",
    QsoColTone::Partner => "gold",
    QsoColTone::Transmitter => "muted",
  }
}

/// 提交动线的一步：语气、归属标签词条、标题词条、说明词条。
pub(super) struct FlowStep {
  pub tone: &'static str,
  pub who: &'static str,
  pub title: &'static str,
  pub note: &'static str,
}

/// 提交动线的 4 步：导出（本页）→ 核对（手工）→ 提交（官网）→ 留档（本地）。
pub(super) fn flow_step(index: usize) -> FlowStep {
  match index {
    0 => FlowStep {
      tone: "accent",
      who: "knowledge.cb-flow-who-page",
      title: "learning.export",
      note: "knowledge.cb-flow-note-export",
    },
    1 => FlowStep {
      tone: "blue",
      who: "knowledge.cb-flow-who-hand",
      title: "morse.check",
      note: "knowledge.cb-flow-note-check",
    },
    2 => FlowStep {
      tone: "gold",
      who: "knowledge.website",
      title: "learning.submit",
      note: "knowledge.cb-flow-note-submit",
    },
    _ => FlowStep {
      tone: "muted",
      who: "knowledge.cb-flow-who-local",
      title: "knowledge.cb-flow-title-keep",
      note: "knowledge.cb-flow-note-keep",
    },
  }
}
