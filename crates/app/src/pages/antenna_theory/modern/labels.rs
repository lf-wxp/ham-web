//! 页面文案：计数、面板口径、词条键与读法键；编号、缩写与图形标签不翻译。
//!
//! 计数全部由 `ham_web_core::antenna_theory` 的数组长度与派生函数给出；
//! 原文经 `kt_tracked` 挂知识库词典。

use ham_web_core::antenna_theory::{
  THEORY_SECTION_META, THEORY_SECTIONS, TheoryFormulaKind, theory_example_count,
  theory_formula_count,
};

use crate::data::kt_tracked;
use crate::i18n::{t, tf, tp};

/// 页头计数：`4 小节`。
pub(super) fn section_count_text() -> String {
  let count = THEORY_SECTIONS.len();
  tp("knowledge.ath-count-sections", count, &[&count.to_string()])
}

/// 页头计数：`11 公式`（复用 `knowledge.dcm-formula-count`）。
pub(super) fn formula_count_text() -> String {
  let count = theory_formula_count();
  tp("knowledge.dcm-formula-count", count, &[&count.to_string()])
}

/// 页头计数：`2 个实例`。
pub(super) fn example_count_text() -> String {
  let count = theory_example_count();
  tp("knowledge.ath-count-examples", count, &[&count.to_string()])
}

/// 页头导语（范围说明）。
pub(super) fn intro_text() -> String {
  t("knowledge.ath-intro")
}

/// 小节读法标签的词条键（`在哪测` / `有多宽` / `多弱能收` / `隔多远`）。未登记返回 `None`。
pub(super) fn read_label_key(key: &str) -> Option<&'static str> {
  match key {
    "range" => Some("knowledge.ath-read-range"),
    "q" => Some("knowledge.ath-read-q"),
    "noise" => Some("knowledge.ath-read-noise"),
    "coupling" => Some("knowledge.ath-read-coupling"),
    _ => None,
  }
}

/// 小节读法标签文案：已登记的小节走三语词条，否则为空串。
pub(super) fn read_label_text(key: &str) -> String {
  read_label_key(key).map(t).unwrap_or_default()
}

/// 第 `index` 节的读法标签（四步读法索引与理论台共用）。
pub(super) fn read_label_at(index: usize) -> String {
  THEORY_SECTION_META
    .get(index)
    .map(|meta| read_label_text(meta.key))
    .unwrap_or_default()
}

/// 理论台标题：`理论台 / THEORY BENCH`。
pub(super) fn bench_title_text() -> String {
  t("knowledge.ath-bench-title")
}

/// 理论台头右旗标：`4 QUANTITIES`（个数由小节数派生）。
pub(super) fn bench_flag_text() -> String {
  let count = THEORY_SECTIONS.len().to_string();
  tf("knowledge.ath-bench-flag", &[&count])
}

/// 窄屏 2 × 2 读数组的无障碍名。
pub(super) fn bench_lite_aria_text() -> String {
  t("knowledge.ath-bench-lite-aria")
}

/// 理论台读图注：示意，不是计算器或读数。
pub(super) fn bench_note_text() -> String {
  t("knowledge.ath-bench-note")
}

/// 第 `index` 节的面板标题：`01 近场 / 远场边界 / NEAR–FAR`。
///
/// 节标题取 `THEORY_SECTIONS` 的原文（经 `kt_tracked` 挂知识库词典），序号与英文小标
/// 取 `THEORY_SECTION_META`，不另立一份界面词条。
pub(super) fn section_title_text(index: usize) -> String {
  let Some(meta) = THEORY_SECTION_META.get(index) else {
    return String::new();
  };
  let Some((title, _)) = THEORY_SECTIONS.get(index) else {
    return String::new();
  };
  format!("{} {} / {}", meta.no, kt_tracked(title), meta.en)
}

/// 第 `index` 节的面板口径：`3 条 · 含实例`（无实例的小节只写 `3 条`）。
pub(super) fn section_meta_text(index: usize) -> String {
  let Some((_, rows)) = THEORY_SECTIONS.get(index) else {
    return String::new();
  };
  let count = rows.len();
  let count_text = tp("exam.formula-item-count", count, &[&count.to_string()]);
  let has_example = rows
    .iter()
    .any(|formula| formula.kind == TheoryFormulaKind::Example);
  if has_example {
    format!("{} · {}", count_text, t("knowledge.ath-meta-example"))
  } else {
    count_text
  }
}

/// 仪器卡片标题的词条键。未登记返回 `None`。
pub(super) fn inst_title_key(key: &str) -> Option<&'static str> {
  match key {
    "range" => Some("knowledge.ath-inst-range-title"),
    "q" => Some("knowledge.ath-inst-q-title"),
    "noise" => Some("knowledge.ath-inst-noise-title"),
    "coupling" => Some("knowledge.ath-inst-coupling-title"),
    _ => None,
  }
}

/// 仪器卡片标题文案：已登记的小节走三语词条，否则为空串。
pub(super) fn inst_title_text(key: &str) -> String {
  inst_title_key(key).map(t).unwrap_or_default()
}

/// 一节仪器卡片的两条读数（标签词条键, 数值词条键），顺序与设计板一致。
pub(super) fn inst_reads(key: &str) -> Option<[(&'static str, &'static str); 2]> {
  match key {
    "range" => Some([
      (
        "knowledge.ath-inst-range-near",
        "knowledge.ath-inst-range-near-val",
      ),
      (
        "knowledge.ath-inst-range-far",
        "knowledge.ath-inst-range-far-val",
      ),
    ]),
    "q" => Some([
      (
        "knowledge.ath-inst-q-sharp",
        "knowledge.ath-inst-q-sharp-val",
      ),
      ("tools.bandwidth", "knowledge.ath-inst-q-broad-val"),
    ]),
    "noise" => Some([
      ("log.antenna", "knowledge.ath-inst-noise-ant-val"),
      (
        "knowledge.ath-inst-noise-dir",
        "knowledge.ath-inst-noise-dir-val",
      ),
    ]),
    "coupling" => Some([
      (
        "knowledge.ath-inst-coupling-near",
        "knowledge.ath-inst-coupling-near-val",
      ),
      (
        "knowledge.ath-inst-coupling-far",
        "knowledge.ath-inst-coupling-far-val",
      ),
    ]),
    _ => None,
  }
}

/// 仪器读图注的词条键。未登记返回 `None`。
pub(super) fn inst_note_key(key: &str) -> Option<&'static str> {
  match key {
    "range" => Some("knowledge.ath-inst-range-note"),
    "q" => Some("knowledge.ath-inst-q-note"),
    "noise" => Some("knowledge.ath-inst-noise-note"),
    "coupling" => Some("knowledge.ath-inst-coupling-note"),
    _ => None,
  }
}

/// 仪器读图注文案：已登记的小节走三语词条，否则为空串。
pub(super) fn inst_note_text(key: &str) -> String {
  inst_note_key(key).map(t).unwrap_or_default()
}

/// 仪器读数列表的无障碍名：`近场 / 远场边界要点`。
pub(super) fn inst_reads_aria_text(index: usize) -> String {
  let Some((title, _)) = THEORY_SECTIONS.get(index) else {
    return String::new();
  };
  tf("knowledge.ath-inst-reads-aria", &[&kt_tracked(title)])
}

/// 公式读法键的词条键，按 core 稳定键（`TheoryFormula::key`）匹配。未登记返回 `None`。
pub(super) fn formula_read_key(key: &str) -> Option<&'static str> {
  match key {
    "far-field" => Some("knowledge.ath-read-far-field"),
    "reactive-near-field" => Some("knowledge.ath-read-reactive-near-field"),
    "example-2m-yagi" => Some("knowledge.ath-read-example-2m-yagi"),
    "q-definition" => Some("knowledge.ath-read-q-definition"),
    "bandwidth-q" => Some("knowledge.ath-read-bandwidth-q"),
    "example-loop" => Some("knowledge.ath-read-example-loop"),
    "noise-temperature" => Some("knowledge.ath-read-noise-temperature"),
    "system-noise" => Some("knowledge.ath-read-system-noise"),
    "g-t" => Some("knowledge.ath-read-g-t"),
    "mutual-coupling" => Some("knowledge.ath-read-mutual-coupling"),
    "spacing-rule" => Some("knowledge.ath-read-spacing-rule"),
    _ => None,
  }
}

/// 一条实例公式的两栏对照（每栏：波段键 / 条件键 / 结果键），按 core 稳定键匹配。
/// 只有 `example-2m-yagi`、`example-loop` 有对照。
pub(super) fn example_cmp_keys(key: &str) -> Option<[[&'static str; 3]; 2]> {
  match key {
    "example-2m-yagi" => Some([
      [
        "knowledge.ath-cmp-example-2m-yagi-1-band",
        "knowledge.ath-cmp-example-2m-yagi-1-meta",
        "knowledge.ath-cmp-example-2m-yagi-1-val",
      ],
      [
        "knowledge.ath-cmp-example-2m-yagi-2-band",
        "knowledge.ath-cmp-example-2m-yagi-2-meta",
        "knowledge.ath-cmp-example-2m-yagi-2-val",
      ],
    ]),
    "example-loop" => Some([
      [
        "knowledge.ath-cmp-example-loop-1-band",
        "knowledge.ath-cmp-example-loop-1-meta",
        "knowledge.ath-cmp-example-loop-1-val",
      ],
      [
        "knowledge.ath-cmp-example-loop-2-band",
        "knowledge.ath-cmp-example-loop-2-meta",
        "knowledge.ath-cmp-example-loop-2-val",
      ],
    ]),
    _ => None,
  }
}
