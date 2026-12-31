//! 现代风 `/cabrillo` 的文案与派生单测：词条齐全、无设计期说明、计数与读数由源表派生。
//!
//! 这里只核对词条与显示结果；样例、行类别与头信息顺序由 core 的测试覆盖。

use ham_web_core::cabrillo::{
  CABRILLO_CONCEPTS, CABRILLO_QSO_COLUMNS, CABRILLO_TIPS, claimed_score_line_no, header_line_count,
  sample_line_count, sample_qso_line, sample_score,
};
use ham_web_core::contest::{CONTESTS, Exch, Scoring, contest};

use super::labels::*;
use crate::i18n::t;

/// 读者文案（页头、索引、生成器、文件剖面、提交动线与面板脚注）用到的词条。
const PAGE_KEYS: &[&str] = &[
  "knowledge.cb-kicker",
  "knowledge.cb-title-en",
  "knowledge.cb-counts",
  "knowledge.cb-scope-lead",
  "knowledge.cb-scope-tail",
  "knowledge.cb-head-sample-note",
  "knowledge.cb-index-label",
  "knowledge.cb-index-nav",
  "knowledge.cb-index-generate",
  "knowledge.cb-index-anatomy",
  "knowledge.cb-index-flow",
  "knowledge.cb-index-count-contests",
  "knowledge.cb-index-count-cols",
  "knowledge.cb-index-count-score",
  "knowledge.cb-gen-title",
  "knowledge.cb-gen-meta",
  "knowledge.cb-gen-foot",
  "knowledge.cb-form-note",
  "knowledge.cb-meta-exchange",
  "knowledge.cb-meta-scoring",
  "knowledge.cb-scoring-cqww",
  "knowledge.cb-scoring-wpx",
  "knowledge.cb-scoring-arrldx",
  "knowledge.cb-scoring-simple",
  "knowledge.cb-scoring-dxcc",
  "knowledge.cb-scoring-zone",
  "knowledge.cb-source-link",
  "knowledge.cb-action-note-empty",
  "knowledge.cb-action-note-ready",
  "knowledge.cb-state-empty",
  "knowledge.cb-state-done",
  "knowledge.cb-empty-steps-aria",
  "knowledge.cb-empty-step-1",
  "knowledge.cb-output-readout-aria",
  "knowledge.cb-readout-score",
  "knowledge.cb-readout-lines",
  "knowledge.cb-code-aria",
  "knowledge.cb-result-foot",
  "knowledge.cb-result-foot-zero",
  "knowledge.cb-anatomy-title",
  "knowledge.cb-anatomy-meta",
  "knowledge.cb-concepts-aria",
  "knowledge.cb-sheet-aria",
  "knowledge.cb-sample-tag",
  "knowledge.cb-sheet-meta",
  "knowledge.cb-zone-header-en",
  "knowledge.cb-zone-qso-en",
  "knowledge.cb-zone-header-note",
  "knowledge.cb-zone-header-note-line",
  "knowledge.cb-zone-qso-note",
  "knowledge.cb-zone-qso-note-line",
  "knowledge.cb-header-col1-aria",
  "knowledge.cb-header-col2-aria",
  "knowledge.cb-null",
  "knowledge.cb-qso-cols-aria",
  "knowledge.cb-raw-aria",
  "knowledge.cb-end-note",
  "knowledge.cb-score-kicker",
  "knowledge.cb-score-mults",
  "knowledge.cb-score-note",
  "knowledge.cb-anatomy-foot",
  "knowledge.cb-flow-title",
  "knowledge.cb-flow-meta",
  "knowledge.cb-flow-who-page",
  "knowledge.cb-flow-who-hand",
  "knowledge.cb-flow-who-local",
  "knowledge.cb-flow-title-keep",
  "knowledge.cb-flow-note-export",
  "knowledge.cb-flow-note-check",
  "knowledge.cb-flow-note-submit",
  "knowledge.cb-flow-note-keep",
  "knowledge.cb-flow-foot",
  "knowledge.cb-toast-generated",
  "knowledge.cb-toast-switched",
];

/// 读者文案不得残留设计期说明片段。
const DESIGN_PHRASES: &[&str] = &[
  "逐字照录",
  "原文照录",
  "呈现派生",
  "取自 core",
  "crates/",
  "STATIC",
  "SIG ·",
  "LOCAL ·",
  "数据契约",
  "版式状态",
  "族级参考",
  "路由外壳",
  "页尾",
  "设计板",
  "TOPIC_TOPS",
  "RELATED",
  "不写 URL",
  "不请求后端",
  "静态数据",
  "静态页",
];

#[test]
fn page_keys_exist_and_have_no_design_notes() {
  for key in PAGE_KEYS {
    let text = t(key);
    assert_ne!(text, *key, "缺少中文词条：{key}");
    assert!(!text.is_empty(), "词条为空：{key}");
    for phrase in DESIGN_PHRASES {
      assert!(
        !text.contains(phrase),
        "词条 {key} 残留设计期说明「{phrase}」：{text}"
      );
    }
  }
}

/// 英文 / 西班牙语词典里的本页词条同样不得残留设计期说明；行数下限防止扫描静默变空。
#[test]
fn localized_copy_has_no_design_notes() {
  for (lang, dict) in [
    (
      "en",
      include_str!("../../../../../../data/i18n/en/knowledge.json"),
    ),
    (
      "es",
      include_str!("../../../../../../data/i18n/es/knowledge.json"),
    ),
  ] {
    let lines: Vec<&str> = dict
      .lines()
      .filter(|line| line.contains("\"knowledge.cb-"))
      .collect();
    assert!(
      lines.len() >= 70,
      "{lang} 只扫到 {} 条本页词条",
      lines.len()
    );
    for line in lines {
      let text = line.to_lowercase();
      for forbidden in [
        "static ·",
        "sig ·",
        "crates/",
        "verbatim",
        "as recorded",
        "source order",
        "data contract",
        "layout states",
        "family reference",
        "static data",
        "static page",
        "tal cual",
        "literal",
        "orden original",
        "contrato de datos",
        "datos estáticos",
        "página estática",
      ] {
        assert!(
          !text.contains(forbidden),
          "{lang} 含设计期说明「{forbidden}」：{line}"
        );
      }
    }
  }
}

#[test]
fn counts_are_derived_from_sources() {
  assert!(counts_text().contains("4 条格式概念"));
  assert!(counts_text().contains("4 条提交要点"));
  assert!(counts_text().contains("15 个竞赛"));
  assert!(counts_text().contains("1 台生成器"));
  assert_eq!(
    head_sample_note_text(),
    "样例 QSO 行 · 11 列 · 最后一位是发射机"
  );
  assert_eq!(index_contests_text(), "15 个竞赛");
  assert_eq!(index_concepts_text(), "4 条概念");
  assert_eq!(index_cols_text(), "11 列");
  assert_eq!(index_score_text(), "4 项读数");
  assert_eq!(index_steps_text(), "4 步");
  assert_eq!(anatomy_meta_text(), "4 条概念 · 16 行头信息 · 11 列 QSO 行");
  assert_eq!(concepts_aria_text(), "4 条格式概念");
  assert_eq!(qso_cols_aria_text(), "QSO 行的 11 列");
  assert_eq!(flow_meta_text(), "4 步 · 只有第 1 步在页内");
  assert_eq!(header_col1_aria_text(), "头信息第 1 至 10 行");
  assert_eq!(header_col2_aria_text(), "头信息第 11 至 16 行");
}

#[test]
fn sample_readouts_match_core() {
  let score = sample_score();
  assert_eq!(
    (score.qsos, score.points, score.mults, score.total),
    (4, 4, 3, 12)
  );
  assert_eq!(header_line_count(), 16);
  assert_eq!(sample_line_count(), 21);
  assert_eq!(claimed_score_line_no(), 11);
  assert_eq!(CABRILLO_CONCEPTS.len(), 4);
  assert_eq!(CABRILLO_TIPS.len(), 4);
  assert_eq!(CABRILLO_QSO_COLUMNS.len(), 11);
  assert_eq!(CONTESTS.len(), 15);
  assert_eq!(sheet_meta_text(), "21 行 · 4 条 QSO");
  assert_eq!(
    sheet_aria_text(),
    "Cabrillo 文件结构：16 行头信息、4 条 QSO 行、END-OF-LOG"
  );
  assert_eq!(zone_header_en_text(), "HEADER · 16 LINES");
  assert_eq!(zone_qso_en_text(), "QSO LINE · 11 COLUMNS");
  assert!(
    score_note_text().contains("第 11 行"),
    "{}",
    score_note_text()
  );
  assert_eq!(
    sample_qso_line(),
    "QSO: 14020 CW 2026-10-31 0010 BG4ABC 599 24 JA1ABC 599 25 0"
  );
}

#[test]
fn output_texts_and_units_are_derived() {
  assert_eq!(output_state_text(false, 0), "未生成");
  assert_eq!(output_state_text(true, 21), "已生成 · 21 行");
  assert_eq!(
    action_note_text("CQ-WW-CW", false),
    "生成后可下载 · 文件名 CQ-WW-CW.cbr"
  );
  assert_eq!(
    action_note_text("CQ-WW-CW", true),
    "下载 CQ-WW-CW.cbr · text/plain"
  );
  assert_eq!(count_unit("exam.formula-item-count", 4), "条");
  assert_eq!(count_unit("common.lines", 21), "行");
  assert_eq!(result_foot_text(0), "0 条 QSO · 只生成头信息与 END-OF-LOG");
  assert_eq!(result_foot_text(4), "按时间排序 · 重复不计分");
  assert_eq!(
    code_aria_text("CQ-WW-CW.cbr"),
    "CQ-WW-CW.cbr 的生成结果（可横向滚动）"
  );
  assert_eq!(
    toast_generated_text("CQ-WW-CW", 21),
    "已生成 · CQ-WW-CW.cbr · 21 行"
  );
  assert_eq!(
    toast_switched_text("CQ WW DX CW"),
    "已切到 CQ WW DX CW · 输出已清空"
  );
}

#[test]
fn contest_meta_and_flow_steps_are_derived() {
  let cqww = contest("CQ-WW-CW").unwrap();
  assert_eq!(contest_mode_text(cqww), "CW");
  assert_eq!(exchange_text(Exch::CqZone), "CQ 分区");
  assert_eq!(scoring_text(cqww.scoring), "分区 / 实体系数");
  let iaru = contest("IARU-HF").unwrap();
  assert_eq!(contest_mode_text(iaru), "混合");
  for scoring in [
    Scoring::CqWw,
    Scoring::Wpx,
    Scoring::ArrlDx,
    Scoring::Simple,
    Scoring::DxccPerBand,
    Scoring::ZoneMults,
  ] {
    assert!(!scoring_text(scoring).is_empty());
  }
  let tones: Vec<&str> = (0..CABRILLO_TIPS.len())
    .map(|index| flow_step(index).tone)
    .collect();
  assert_eq!(tones, ["accent", "blue", "gold", "muted"]);
  assert_eq!(flow_step(0).who, "knowledge.cb-flow-who-page");
  assert_eq!(flow_step(2).who, "knowledge.website");
  assert_eq!(flow_step(3).title, "knowledge.cb-flow-title-keep");
  assert_eq!(pad2(3), "03");
}

#[test]
fn export_notes_explain_scope_and_platform_limitations() {
  let note = format!(
    "{} {}",
    t("knowledge.cb-scope-lead"),
    t("knowledge.cb-gen-foot")
  );
  for word in ["CONTEST_ID", "场次", "台站", "实测", "不上传"] {
    assert!(note.contains(word), "缺少导出范围说明「{word}」：{note}");
  }
  let freq = t("knowledge.cb-zone-qso-note-line");
  for value in ["30", "1000", "50", "144", "432"] {
    assert!(freq.contains(value), "缺少频率规则「{value}」：{freq}");
  }
}
