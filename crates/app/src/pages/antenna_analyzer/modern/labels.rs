//! 页面文案映射：把 core 的摘词与稳定键接到三语词条，并派生页头计数、面板口径与读数带小注。
//!
//! 摘词（工具短名 / 读数 / 选型提示、概念短词 / 读法键、应用短词 / 读法、要点短名 / 标签）
//! 在 core 里以中文派生值保存；这里的映射表把它们一一对到词条键，单测保证每条摘词都能命中，
//! 且中文界面下词条取值与 core 摘词逐字一致。

use ham_web_core::antenna_analyzer::{
  ANALYZER_CONCEPT_META, ANALYZER_TIP_META, ANALYZER_TIPS, ANALYZER_TOOL_META, ANALYZER_TOOLS,
  ANALYZER_USE_META, ANALYZER_USES, SMITH_CONCEPTS, analyzer_segment_count,
};

use crate::i18n::{t, tf, tp};

/// 页头计数：`3 工具`。
pub(super) fn tool_count_text() -> String {
  let count = ANALYZER_TOOLS.len();
  tp("knowledge.anz-count-tools", count, &[&count.to_string()])
}

/// 页头计数：`4 概念`（复用 `knowledge.mdm-concept-count`）。
pub(super) fn concept_count_text() -> String {
  let count = SMITH_CONCEPTS.len();
  tp("knowledge.mdm-concept-count", count, &[&count.to_string()])
}

/// 页头计数：`4 个应用`。
pub(super) fn use_count_text() -> String {
  let count = ANALYZER_USES.len();
  tp("knowledge.anz-count-uses", count, &[&count.to_string()])
}

/// 页头计数：`4 要点`（复用 `knowledge.lc-tip-count`）。
pub(super) fn tip_count_text() -> String {
  let count = ANALYZER_TIPS.len();
  tp("knowledge.lc-tip-count", count, &[&count.to_string()])
}

/// 页头计数：`29 段文字`（复用 `knowledge.wspr-segment-count`）。
pub(super) fn segment_count_text() -> String {
  let count = analyzer_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 01 面板口径：`3 类工具 · 三种测量位置`。
pub(super) fn tools_meta_text() -> String {
  let count = ANALYZER_TOOLS.len();
  tp("knowledge.anz-tools-meta", count, &[&count.to_string()])
}

/// 02 面板口径：`4 条概念 · Γ 平面几何示意`。
pub(super) fn chart_meta_text() -> String {
  let count = SMITH_CONCEPTS.len();
  tp("knowledge.anz-chart-meta", count, &[&count.to_string()])
}

/// 03 面板口径：`4 条 · 扫频与单点测量`。
pub(super) fn uses_meta_text() -> String {
  let count = ANALYZER_USES.len();
  tp("knowledge.anz-uses-meta", count, &[&count.to_string()])
}

/// 04 面板口径：`4 条 · 测量条件`。
pub(super) fn tips_meta_text() -> String {
  let count = ANALYZER_TIPS.len();
  tp("knowledge.anz-tips-meta", count, &[&count.to_string()])
}

/// 工具读数摘词（按 `AnalyzerToolMeta::key`）→ 词条键。
pub(super) fn tool_read_key(key: &str) -> &'static str {
  match key {
    "analyzer" => "knowledge.anz-tool-analyzer-read",
    "swr" => "knowledge.anz-tool-swr-read",
    _ => "knowledge.anz-tool-vna-read",
  }
}

/// 工具选型提示（按 `AnalyzerToolMeta::key`）→ 词条键。
pub(super) fn tool_use_key(key: &str) -> &'static str {
  match key {
    "analyzer" => "knowledge.anz-tool-analyzer-use",
    "swr" => "knowledge.anz-tool-swr-use",
    _ => "knowledge.anz-tool-vna-use",
  }
}

/// 读数带里的工具短名 → 词条键（`驻波表` 复用 DIY 仪器词条）。
pub(super) fn tool_abbr_key(abbr: &str) -> &'static str {
  match abbr {
    "天分仪" => "knowledge.anz-tool-analyzer-abbr",
    "驻波表" => "diy.instrument-swr",
    _ => "knowledge.anz-tool-vna-abbr",
  }
}

/// 选型条里的工具短名 → 词条键（`NanoVNA` 为型号不译，另走独立词条保持三语同形）。
pub(super) fn tool_short_key(short: &str) -> &'static str {
  match short {
    "天分仪" => "knowledge.anz-tool-analyzer-abbr",
    "驻波表" => "diy.instrument-swr",
    _ => "knowledge.anz-tool-vna-short",
  }
}

/// 概念短词 → 词条键。
pub(super) fn concept_word_key(word: &str) -> &'static str {
  match word {
    "圆心" => "knowledge.anz-word-center",
    "等驻波圆" => "knowledge.anz-word-swr-ring",
    "感性与容性" => "knowledge.anz-word-reactance",
    _ => "knowledge.anz-word-chart",
  }
}

/// 概念读法键 → 词条键。
pub(super) fn concept_short_key(short: &str) -> &'static str {
  match short {
    "50Ω · 1:1" => "knowledge.anz-concept-center-short",
    "同一圆 · 同一 SWR" => "knowledge.anz-concept-swr-short",
    "上 +jX / 下 -jX" => "knowledge.anz-concept-reactance-short",
    _ => "knowledge.anz-concept-chart-short",
  }
}

/// 应用短词 → 词条键（`谐振 / 带宽 / 馈线` 复用既有短词条）。
pub(super) fn use_word_key(word: &str) -> &'static str {
  match word {
    "带宽" => "tools.bandwidth",
    "阻抗性质" => "knowledge.anz-word-impedance-kind",
    "馈线" => "knowledge.fl-chain-feedline",
    _ => "knowledge.at-fig-resonance",
  }
}

/// 应用读法 chip → 词条键。
pub(super) fn use_read_key(read: &str) -> &'static str {
  match read {
    "SWR ≤ 2:1 的范围" => "knowledge.anz-use-bandwidth-read",
    "偏感 / 偏容 → 补偿" => "knowledge.anz-use-reactance-read",
    "已知负载 → 损耗 / 电气长度" => "knowledge.anz-use-feedline-read",
    _ => "knowledge.anz-use-resonance-read",
  }
}

/// 要点短名 → 词条键。
pub(super) fn tip_name_key(name: &str) -> &'static str {
  match name {
    "远离金属" => "knowledge.anz-tip-env",
    "边调边扫" => "knowledge.anz-tip-trim",
    "选带宽" => "knowledge.anz-tip-noise",
    _ => "knowledge.anz-tip-cal",
  }
}

/// 要点标签 → 词条键；`SOL` 是校准件缩写，三语同形，不映射词条。
pub(super) fn tip_tag_key(tag: &str) -> Option<&'static str> {
  match tag {
    "位置" => Some("tools.position"),
    "修剪" => Some("knowledge.anz-tag-trim"),
    "干扰" => Some("knowledge.anz-tag-noise"),
    _ => None,
  }
}

/// 要点标签的显示文案：`SOL` 原样显示，其余走界面词条。
pub(super) fn tip_tag_text(tag: &str) -> String {
  tip_tag_key(tag).map_or_else(|| tag.to_owned(), t)
}

fn join_labels<'a>(keys: impl Iterator<Item = &'a str>) -> String {
  keys.map(t).collect::<Vec<_>>().join(" / ")
}

/// 读数带第 1 格小注：`VNA / 天分仪 / 驻波表`。
pub(super) fn readout_tools_sub() -> String {
  join_labels(
    ANALYZER_TOOL_META
      .iter()
      .map(|meta| tool_abbr_key(meta.abbr)),
  )
}

/// 读数带第 2 格小注：`圆图 / 圆心 / 等驻波圆 / 感性与容性`。
pub(super) fn readout_concepts_sub() -> String {
  join_labels(
    ANALYZER_CONCEPT_META
      .iter()
      .map(|meta| concept_word_key(meta.word)),
  )
}

/// 读数带第 3 格小注：`谐振 / 带宽 / 阻抗性质 / 馈线`。
pub(super) fn readout_uses_sub() -> String {
  join_labels(ANALYZER_USE_META.iter().map(|meta| use_word_key(meta.word)))
}

/// 读数带第 4 格小注：`先校准 / 远离金属 / 边调边扫 / 选带宽`。
pub(super) fn readout_tips_sub() -> String {
  join_labels(ANALYZER_TIP_META.iter().map(|meta| tip_name_key(meta.name)))
}

/// 选型条：`看阻抗与圆图 → NanoVNA；只扫驻波与谐振 → 天分仪；在线监视匹配 → 驻波表。`
pub(super) fn tool_guide_text() -> String {
  let mut args: Vec<String> = Vec::with_capacity(6);
  for meta in &ANALYZER_TOOL_META {
    args.push(t(tool_use_key(meta.key)));
    args.push(t(tool_short_key(meta.short)));
  }
  let refs: Vec<&str> = args.iter().map(String::as_str).collect();
  tf("knowledge.anz-tool-guide", &refs)
}
