//! 天线匹配与馈线（现代风）：按设计板 `pg_feedline` 落成 S9「匹配链路台」。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 `7 馈线 · 7 概念 · 5 失配档 ·
//! 45 段文字` / 副标题 / 范围说明 / 三档读法索引 + 340px 驻波表）→ 4 项读数 →
//! 01 馈线册（三组 7 行 + 14 MHz 损耗条 / 速度因子）→ 02 匹配与读数（典型链路 +
//! 3 张器件 / 条件卡 + 2 × 2 读数卡）→ 03 失配阶梯（五档 + 反射条 + 两组 dB 读数）。
//! 页头、读数与 01 馈线册在首屏同步挂载，02 与 03 各包 `Deferred` 让出首帧
//! （占位见 `docs/engineering/performance.md` §2）。
//!
//! 数据口径：7 条馈线、7 条匹配概念、5 档失配来自 `ham_web_core::feedline`；分组、
//! 线型词、14 MHz 参考损耗、速度因子、链路位、状态词与阶梯端点都由 core 的派生
//! 函数从源数据摘出（`feedline_bench_row` / `reference_loss_db` / `MISMATCH_BENCH`）。
//! 中文原文经 `kt_tracked` 走知识库词典；驻波表几何由
//! `ham_web_core::page_head_svg::fl_gauge_geometry` 按宽度重绘。页面没有筛选 / 搜索 /
//! 存储 / 请求；页尾「自测 3 题」与「相关主题」由路由外壳追加，设计板专用的版式状态 /
//! 数据契约 / 族级参考 / 页尾位置面板与页头签名徽标不进产品页。

mod chain;
mod device_card;
mod gauge;
mod gauge_lite;
mod gauge_svg;
mod head;
mod head_side;
mod ladder_panel;
mod line_group;
mod line_row;
mod lines_panel;
mod match_panel;
mod page;
mod read_card;
mod readouts;
mod step_row;

use ham_web_core::feedline::{
  FEEDLINES, FeedlineGroup, LossReading, MATCHING, MISMATCH, MISMATCH_BENCH, MismatchBenchStep,
  ReflectedPct, feedline_bench_row, feedline_group_count, feedline_number, reflected_bar_pct,
};
use ham_web_core::related::RELATED;

use crate::data::core_text_tracked;
use crate::i18n::{decimal_comma, t, tf, tp};
use crate::kit_modern::instrument_parts::ReadPathItem;

pub(crate) use page::ModernFeedlinePage;

/// 页头领域标签（阻抗范围，不译）。
pub(super) const FL_IMPEDANCE_TAG: &str = "50 Ω / 75 Ω";

pub(super) const READPATH: [ReadPathItem; 3] = [
  ("01", "knowledge.fl-readpath-select", "blue"),
  ("02", "knowledge.fl-readpath-place", "accent"),
  ("03", "knowledge.fl-readpath-read", "gold"),
];

/// 三组馈线的展示元数据（顺序与 `FeedlineGroup::ALL` 一致）。
pub(super) struct GroupMeta {
  /// 组名词条键。
  pub name: &'static str,
  /// 等宽英文小标词条键。
  pub en: &'static str,
  /// 色相键。
  pub tone: &'static str,
  /// 右侧列头词条键。
  pub read_head: &'static str,
}

pub(super) const GROUP_META: [GroupMeta; 3] = [
  GroupMeta {
    name: "knowledge.fl-group-coax50",
    en: "knowledge.fl-group-coax50-en",
    tone: "blue",
    read_head: "knowledge.fl-colhead-loss",
  },
  GroupMeta {
    name: "knowledge.fl-group-coax75",
    en: "knowledge.fl-group-coax75-en",
    tone: "gold",
    read_head: "knowledge.fl-colhead-vf",
  },
  GroupMeta {
    name: "knowledge.fl-group-balanced",
    en: "knowledge.fl-group-balanced-en",
    tone: "green",
    read_head: "knowledge.fl-colhead-mixed",
  },
];

pub(super) fn group_index(group: FeedlineGroup) -> usize {
  match group {
    FeedlineGroup::Coax50 => 0,
    FeedlineGroup::Coax75 => 1,
    FeedlineGroup::Balanced => 2,
  }
}

pub(super) fn group_meta(group: FeedlineGroup) -> &'static GroupMeta {
  &GROUP_META[group_index(group)]
}

/// 7 条匹配概念的分组（前 3 条为链路里的器件 / 条件，后 4 条为读失配的读数）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum MatchGroup {
  Device,
  Condition,
  Reading,
}

pub(super) const MATCH_GROUPS: [MatchGroup; 7] = [
  MatchGroup::Device,
  MatchGroup::Device,
  MatchGroup::Condition,
  MatchGroup::Reading,
  MatchGroup::Reading,
  MatchGroup::Reading,
  MatchGroup::Reading,
];

/// 7 条匹配概念的色相（顺序与 `MATCHING` 一致）。
pub(super) const MATCH_TONES: [&str; 7] =
  ["accent", "blue", "green", "blue", "blue", "blue", "blue"];

/// 3 张器件 / 条件卡的标签词条键（顺序与 `MATCHING[0..3]` 一致）。
pub(super) const DEVICE_TAGS: [&str; 3] = [
  "knowledge.fl-dev-tag-balun",
  "knowledge.fl-dev-tag-atu",
  "knowledge.fl-dev-tag-match",
];

/// 3 张器件 / 条件卡的读法键词条键（顺序与 `MATCHING[0..3]` 一致）。
pub(super) const DEVICE_READS: [&str; 3] = [
  "knowledge.fl-dev-read-balun",
  "knowledge.fl-dev-read-atu",
  "knowledge.fl-dev-read-match",
];

/// 4 张读数卡的读法键标签词条键（顺序与 `MATCHING[3..7]` 一致）。
pub(super) const READING_KEY_LABELS: [&str; 4] = [
  "knowledge.fl-key-ideal",
  "knowledge.formula",
  "knowledge.conversion",
  "knowledge.fl-key-direction",
];

/// 反射系数读法键里的公式（符号不译）。
pub(super) const GAMMA_FORMULA: &str = "|Γ| = (VSWR−1)/(VSWR+1)";
/// 换算读法键里的公式（符号不译）。
pub(super) const CONVERT_FORMULA: &str = "RL = 20·lg(1/|Γ|)";
/// 回波损耗卡内公式块（符号不译）。
pub(super) const RL_FORMULA: &str = "RL = −20·lg|Γ| = 20·lg(1/|Γ|)";

/// 4 张读数卡的读法键词条内容；前三张是公式，第四张走界面词典。
pub(super) fn reading_read_text(reading: usize) -> String {
  match reading {
    0 => "1:1".to_owned(),
    1 => GAMMA_FORMULA.to_owned(),
    2 => CONVERT_FORMULA.to_owned(),
    _ => t("knowledge.fl-read-rl-direction"),
  }
}

/// 典型链路的 5 个节点（编号 / 名称词条键 / 等宽副标 / 色相；空色相走默认线色）。
pub(super) const CHAIN: [(&str, &str, &str, &str); 5] = [
  ("01", "knowledge.fl-chain-tx", "50 Ω", "accent"),
  ("02", "knowledge.fl-chain-atu", "ATU", "blue"),
  ("03", "knowledge.fl-chain-feedline", "FEEDLINE", ""),
  ("04", "knowledge.fl-chain-balun", "BALUN", "green"),
  ("05", "log.antenna", "ANTENNA", "gold"),
];

/// 链路下两条注脚（标签词条键 / 正文词条键 / 色相）。
pub(super) const CHAIN_NOTES: [(&str, &str, &str); 2] = [
  (
    "knowledge.fl-chain-atu",
    "knowledge.fl-chain-note-atu",
    "blue",
  ),
  (
    "knowledge.fl-chain-balun",
    "knowledge.fl-chain-note-balun",
    "green",
  ),
];

const _: () = assert!(MATCH_GROUPS.len() == MATCHING.len());
const _: () = assert!(MATCH_TONES.len() == MATCHING.len());
const _: () = assert!(DEVICE_TAGS.len() == 3);
const _: () = assert!(DEVICE_READS.len() == 3);
const _: () = assert!(GROUP_META.len() == FeedlineGroup::ALL.len());

/// 页头馈线数：`7 馈线`。
pub(super) fn line_count_text() -> String {
  let count = FEEDLINES.len();
  tp("knowledge.fl-count-lines", count, &[&count.to_string()])
}

/// 页头概念数：`7 概念`。
pub(super) fn concept_count_text() -> String {
  let count = MATCHING.len();
  tp("knowledge.mdm-concept-count", count, &[&count.to_string()])
}

/// 页头失配档数：`5 失配档`。
pub(super) fn step_count_text() -> String {
  let count = MISMATCH.len();
  tp("knowledge.fl-count-steps", count, &[&count.to_string()])
}

/// 原文段数：每条馈线 3 字段 + 每条概念 2 字段 + 每档失配 2 字段。
pub(super) fn segment_count() -> usize {
  FEEDLINES.len() * 3 + MATCHING.len() * 2 + MISMATCH.len() * 2
}

/// 页头文字段数：`45 段文字`。
pub(super) fn segment_count_text() -> String {
  let count = segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 未分组清单（用于读数带与测试）。
pub(super) fn match_count(group: MatchGroup) -> usize {
  MATCH_GROUPS
    .iter()
    .filter(|&&candidate| candidate == group)
    .count()
}

/// 页头范围说明（已按清理口径改写）。
pub(super) fn scope_text() -> String {
  t("knowledge.fl-scope")
}

/// 驻波表面板角标：`5 档`。
pub(super) fn gauge_count_text() -> String {
  let count = MISMATCH.len();
  tp("knowledge.fl-step-count", count, &[&count.to_string()])
}

/// 01 面板口径：`7 条 · 3 组`。
pub(super) fn lines_meta_text() -> String {
  let lines = FEEDLINES.len();
  let groups = FeedlineGroup::ALL.len();
  format!(
    "{} · {}",
    tp("exam.formula-item-count", lines, &[&lines.to_string()]),
    tp("common.group-count", groups, &[&groups.to_string()]),
  )
}

fn devices_count_text() -> String {
  let count = match_count(MatchGroup::Device);
  tp("knowledge.fl-count-devices", count, &[&count.to_string()])
}

fn conditions_count_text() -> String {
  let count = match_count(MatchGroup::Condition);
  tp(
    "knowledge.fl-count-conditions",
    count,
    &[&count.to_string()],
  )
}

fn readings_count_text() -> String {
  let count = match_count(MatchGroup::Reading);
  tp("knowledge.fl-count-readings", count, &[&count.to_string()])
}

/// 02 面板口径：`7 条 · 2 器件 · 1 条件 · 4 读数`。
pub(super) fn match_meta_text() -> String {
  let count = MATCHING.len();
  format!(
    "{} · {} · {} · {}",
    tp("exam.formula-item-count", count, &[&count.to_string()]),
    devices_count_text(),
    conditions_count_text(),
    readings_count_text(),
  )
}

/// 02 器件小节的计数说明：`3 条 · 先看链路里的位置`。
pub(super) fn devices_subcount_text() -> String {
  let count = match_count(MatchGroup::Device) + match_count(MatchGroup::Condition);
  tf("knowledge.fl-subcount-devices", &[&count.to_string()])
}

/// 02 读数小节的计数说明：`4 条 · 再读失配`。
pub(super) fn readings_subcount_text() -> String {
  let count = match_count(MatchGroup::Reading);
  tf("knowledge.fl-subcount-readings", &[&count.to_string()])
}

/// 4 项读数第一条的说明：`5 × 50Ω · 1 × 75Ω · 1 平衡`。
pub(super) fn lines_sub_text() -> String {
  let n50 = feedline_group_count(FeedlineGroup::Coax50);
  let n75 = feedline_group_count(FeedlineGroup::Coax75);
  let balanced = feedline_group_count(FeedlineGroup::Balanced);
  tf(
    "knowledge.fl-readout-lines-sub",
    &[&n50.to_string(), &n75.to_string(), &balanced.to_string()],
  )
}

/// 4 项读数第二条的说明：`2 器件 · 1 条件 · 4 读数`。
pub(super) fn concepts_sub_text() -> String {
  format!(
    "{} · {} · {}",
    devices_count_text(),
    conditions_count_text(),
    readings_count_text(),
  )
}

/// 失配档位跨度：`1.0:1 → >3:1`。
pub(super) fn mismatch_span_text() -> String {
  let first = MISMATCH_BENCH.first().map_or(String::new(), |step| {
    feedline_number(step.vswr, decimal_comma())
  });
  let last = MISMATCH_BENCH.last().map_or(String::new(), |step| {
    feedline_number(&step.vswr.replace("> ", ">"), decimal_comma())
  });
  format!("{first} → {last}")
}

/// 03 面板口径：`5 档 · 1.0:1 → >3:1`。
pub(super) fn ladder_meta_text() -> String {
  format!("{} · {}", gauge_count_text(), mismatch_span_text())
}

/// `core::related::RELATED['/feedline']` 的登记条目。
pub(super) fn related_items() -> &'static [(&'static str, &'static str)] {
  RELATED
    .iter()
    .find(|(route, _)| *route == "/feedline")
    .map_or(&[], |(_, items)| *items)
}

/// 相关主题条数（`4 条相关`）。
pub(super) fn related_count() -> usize {
  related_items().len()
}

/// 4 项读数第四条说明：登记的相关主题名用 ` · ` 连接。
pub(super) fn related_sub_text() -> String {
  related_items()
    .iter()
    .map(|&(_, label)| core_text_tracked(label))
    .collect::<Vec<_>>()
    .join(" · ")
}

/// 状态词键：`match` / `acceptable` / `most-rigs` / `may-derate` / `check`。
pub(super) fn state_key(state: &str) -> &'static str {
  match state {
    "match" => "knowledge.fl-state-match",
    "acceptable" => "knowledge.fl-state-acceptable",
    "most-rigs" => "knowledge.fl-state-most-rigs",
    "may-derate" => "knowledge.fl-state-may-derate",
    "check" => "knowledge.fl-state-check",
    _ => "knowledge.fl-state-match",
  }
}

/// 线型词的界面词条键。
pub(super) fn kind_key(kind: &str) -> &'static str {
  match kind {
    "thin-coax" => "knowledge.fl-kind-thin-coax",
    "thick-coax" => "knowledge.fl-kind-thick-coax",
    "very-thin-coax" => "knowledge.fl-kind-very-thin-coax",
    "low-loss-thick-coax" => "knowledge.fl-kind-low-loss-thick-coax",
    "tv" => "knowledge.fl-kind-tv",
    "balanced" => "knowledge.fl-kind-balanced",
    _ => "knowledge.fl-kind-thin-coax",
  }
}

/// 速度因子行标签的界面词条键。
pub(super) fn vf_label_key(label: &str) -> &'static str {
  match label {
    "rg59-solid" => "knowledge.fl-vf-rg59",
    "rg6-foam" => "knowledge.fl-vf-rg6",
    "ladder-450" => "knowledge.fl-vf-ladder",
    _ => "knowledge.fl-vf-ladder",
  }
}

fn trim_number(value: f64) -> String {
  if value.fract().abs() < f64::EPSILON {
    format!("{value:.0}")
  } else {
    format!("{value}")
  }
}

/// 50Ω 同轴的读数值：`约 6`（由 core 摘出的 dB/100m 数值派生）。
pub(super) fn loss_readout_text(db_per_100m: f64) -> String {
  let number = feedline_number(&trim_number(db_per_100m), decimal_comma());
  tf("knowledge.fl-approx-num", &[&number])
}

/// 75Ω 同轴的速度因子读数值：`0.66 / 0.82`。
pub(super) fn velocity_readout_text(
  rows: &[ham_web_core::feedline::FeedlineVelocityRow],
) -> String {
  rows
    .iter()
    .map(|row| feedline_number(row.value, decimal_comma()))
    .collect::<Vec<_>>()
    .join(" / ")
}

/// 失配阶梯的反射功率文本：`0%` / `约 4%` / `> 25%`。
pub(super) fn pct_text(step: &MismatchBenchStep) -> String {
  match step.reflected_pct {
    ReflectedPct::Exact(value) => format!("{value}%"),
    ReflectedPct::About(value) => tf("knowledge.fl-approx-pct", &[&value.to_string()]),
    ReflectedPct::GreaterThan(value) => format!("> {value}%"),
  }
}

pub(super) fn loss_text(reading: LossReading) -> String {
  match reading {
    LossReading::Db(value) => format!("{} dB", feedline_number(value, decimal_comma())),
    LossReading::Unbounded => "—".to_owned(),
    LossReading::LowerThanAtThree => t("knowledge.fl-loss-lower"),
    LossReading::HigherThanAtThree => t("knowledge.fl-loss-higher"),
  }
}

/// 反射功率条宽度：`0%` / `13%` / `37%` / `83%` / `100%`。
pub(super) fn reflected_bar_width(step: &MismatchBenchStep) -> String {
  format!("{:.0}%", reflected_bar_pct(step))
}

/// 馈线 50Ω 同轴的损耗条宽度。
pub(super) fn loss_bar_width(db_per_100m: f64) -> String {
  format!(
    "{:.0}%",
    ham_web_core::feedline::feedline_loss_pct(db_per_100m)
  )
}

/// 行号：`01`…`07`。
pub(super) fn index_no(index: usize) -> String {
  format!("{:02}", index + 1)
}

/// 读数卡标签：`读数 01`…`读数 04`。
pub(super) fn reading_tag_text(reading: usize) -> String {
  let no = format!("{:02}", reading + 1);
  tf("knowledge.fl-reading-tag", &[&no])
}

/// 组内行索引（按 core 源顺序）。
pub(super) fn group_rows(group: FeedlineGroup) -> Vec<usize> {
  (0..FEEDLINES.len())
    .filter(|&index| feedline_bench_row(index).is_some_and(|row| row.group == group))
    .collect()
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn counts_derive_from_the_core_tables() {
    assert_eq!(FEEDLINES.len(), 7);
    assert_eq!(MATCHING.len(), 7);
    assert_eq!(MISMATCH.len(), 5);
    assert_eq!(line_count_text(), "7 馈线");
    assert_eq!(concept_count_text(), "7 概念");
    assert_eq!(step_count_text(), "5 失配档");
    assert_eq!(segment_count(), 45);
    assert_eq!(segment_count_text(), "45 段文字");
    assert_eq!(gauge_count_text(), "5 档");
    assert_eq!(lines_meta_text(), "7 条 · 3 组");
    assert_eq!(match_meta_text(), "7 条 · 2 器件 · 1 条件 · 4 读数");
    assert_eq!(devices_subcount_text(), "3 条 · 先看链路里的位置");
    assert_eq!(readings_subcount_text(), "4 条 · 再读失配");
    assert_eq!(lines_sub_text(), "5 × 50Ω · 1 × 75Ω · 1 平衡");
    assert_eq!(concepts_sub_text(), "2 器件 · 1 条件 · 4 读数");
    assert_eq!(mismatch_span_text(), "1.0:1 → >3:1");
    assert_eq!(ladder_meta_text(), "5 档 · 1.0:1 → >3:1");
    assert_eq!(related_count(), 4);
    assert_eq!(match_count(MatchGroup::Device), 2);
    assert_eq!(match_count(MatchGroup::Condition), 1);
    assert_eq!(match_count(MatchGroup::Reading), 4);
    assert_eq!(group_rows(FeedlineGroup::Coax50), vec![0, 1, 2, 3, 4]);
    assert_eq!(group_rows(FeedlineGroup::Coax75), vec![5]);
    assert_eq!(group_rows(FeedlineGroup::Balanced), vec![6]);
  }

  #[test]
  fn key_tables_follow_the_source_order() {
    assert_eq!(GROUP_META.map(|meta| meta.tone), ["blue", "gold", "green"]);
    assert_eq!(
      READPATH.map(|(no, _, tone)| (no, tone)),
      [("01", "blue"), ("02", "accent"), ("03", "gold")]
    );
    assert_eq!(
      MATCH_GROUPS,
      [
        MatchGroup::Device,
        MatchGroup::Device,
        MatchGroup::Condition,
        MatchGroup::Reading,
        MatchGroup::Reading,
        MatchGroup::Reading,
        MatchGroup::Reading,
      ]
    );
    assert_eq!(
      CHAIN.map(|(no, _, _, _)| no),
      ["01", "02", "03", "04", "05"]
    );
    assert_eq!(CHAIN[2].3, "");
    assert_eq!(CHAIN_NOTES.len(), 2);
    assert_eq!(reading_read_text(0), "1:1");
    assert_eq!(reading_read_text(1), GAMMA_FORMULA);
    assert_eq!(reading_read_text(2), CONVERT_FORMULA);
    // 中文字段值在源文本里逐字可查。
    assert!(MATCHING[0].0.contains("巴伦"));
    assert!(MATCHING[1].0.contains("调谐器"));
    assert!(MATCHING[2].0.contains("阻抗匹配"));
    for (index, step) in MISMATCH_BENCH.iter().enumerate() {
      assert!(MISMATCH[index].0.contains(step.vswr));
    }
  }

  #[test]
  fn mismatch_readings_distinguish_numbers_from_trends() {
    assert_eq!(
      MISMATCH_BENCH.iter().map(pct_text).collect::<Vec<_>>(),
      ["0%", "约 4%", "约 11%", "约 25%", "> 25%"]
    );
    assert_eq!(
      MISMATCH_BENCH
        .iter()
        .map(|step| loss_text(step.return_loss))
        .collect::<Vec<_>>(),
      ["—", "14.0 dB", "9.5 dB", "6.0 dB", "更低"]
    );
    assert_eq!(
      MISMATCH_BENCH
        .iter()
        .map(|step| loss_text(step.mismatch_loss))
        .collect::<Vec<_>>(),
      ["0 dB", "0.18 dB", "0.51 dB", "1.25 dB", "更高"]
    );
    assert_eq!(
      MISMATCH_BENCH
        .iter()
        .map(reflected_bar_width)
        .collect::<Vec<_>>(),
      ["0%", "13%", "37%", "83%", "100%"]
    );
    assert_eq!(loss_readout_text(6.0), "约 6");
    assert_eq!(loss_bar_width(11.0), "92%");
    assert_eq!(
      velocity_readout_text(&[
        ham_web_core::feedline::FeedlineVelocityRow {
          label: "rg59-solid",
          value: "0.66",
        },
        ham_web_core::feedline::FeedlineVelocityRow {
          label: "rg6-foam",
          value: "0.82",
        },
      ]),
      "0.66 / 0.82"
    );
    assert_eq!(reading_tag_text(0), "读数 01");
    assert_eq!(index_no(6), "07");
  }

  #[test]
  fn spanish_readouts_use_decimal_comma() {
    use leptos::prelude::{Get, Set};

    let signal = crate::i18n::locale();
    let prev = signal.get();
    signal.set(crate::i18n::Locale::Es);
    assert_eq!(mismatch_span_text(), "1,0:1 → >3:1");
    assert_eq!(loss_text(LossReading::Db("14.0")), "14,0 dB");
    assert_eq!(loss_text(LossReading::Db("0.18")), "0,18 dB");
    assert_eq!(
      velocity_readout_text(&[ham_web_core::feedline::FeedlineVelocityRow {
        label: "ladder-450",
        value: "0.88–0.95",
      }]),
      "0,88–0,95"
    );
    signal.set(prev);
    assert_eq!(mismatch_span_text(), "1.0:1 → >3:1");
  }

  #[test]
  fn reader_copy_has_no_design_notes() {
    for key in [
      "knowledge.fl-scope",
      "knowledge.fl-lines-foot",
      "knowledge.fl-match-foot",
      "knowledge.fl-ladder-foot",
      "knowledge.fl-gauge-note",
      "knowledge.fl-chain-note",
      "knowledge.fl-ladder-note",
      "knowledge.fl-readout-lines-sub",
    ] {
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
      for forbidden in [
        "逐字照录",
        "照录",
        "原文顺序",
        "顺序不变",
        "取自 core",
        "FEEDLINE_SPECS",
        "crates/",
        "路由外壳",
        "页尾",
        "版式状态",
        "数据契约",
        "族级参考",
        "STATIC",
        "SIG ·",
      ] {
        assert!(
          !text.contains(forbidden),
          "{key} 含设计期说明「{forbidden}」：{text}"
        );
      }
    }
  }
}
