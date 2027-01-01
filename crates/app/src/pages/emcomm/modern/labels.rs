//! 页面文案映射：把 core 的组织标签 / 节点摘词 / NTS 字段 / 频率用途 / 要点短标签
//! 接到三语词条，并派生页头计数与面板口径。
//!
//! 标签与摘词在 core 里以中文保存；这里的映射表把它们一一对到词条（能复用既有词条的复用），
//! 单测保证 core 的每条值都在表里登记、中文词条与 core 值逐字一致。

use ham_web_core::emcomm::{
  EMCOMM_NTS_META, emcomm_band_count, emcomm_band_freq_count, emcomm_band_usage,
  emcomm_concept_count, emcomm_freq_count, emcomm_freq_value_count, emcomm_node_count,
  emcomm_org_count, emcomm_rule_count, emcomm_traffic_count,
};

use crate::i18n::{excerpt_key, pair, t, tf, tp};

/// 页头计数 1：`{} 个概念`（复用易混概念页的计数词条）。
pub(super) fn concept_count_text() -> String {
  let count = emcomm_concept_count();
  tp(
    "exam.confusables-concepts-count",
    count,
    &[&count.to_string()],
  )
}

/// 页头计数 2：`{} 条频率`。
pub(super) fn freq_count_text() -> String {
  let count = emcomm_freq_count();
  tp("knowledge.emcomm-count-freqs", count, &[&count.to_string()])
}

/// 页头计数 3：`{} 条纪律`。
pub(super) fn rule_count_text() -> String {
  let count = emcomm_rule_count();
  tp("knowledge.emcomm-count-rules", count, &[&count.to_string()])
}

/// 值班台卡读数 2 的后半段：`个波段 · {} 条频率`（波段数单独一格显示）。
pub(super) fn crest_band_freqs_text() -> String {
  let count = emcomm_freq_count();
  tp(
    "knowledge.emcomm-crest-band-freqs",
    count,
    &[&count.to_string()],
  )
}

/// 01 面板口径：`3 条 · 两家美国组织 + 一个通用术语`。
pub(super) fn orgs_meta_text() -> String {
  let count = emcomm_org_count();
  tp("knowledge.emcomm-orgs-meta", count, &[&count.to_string()])
}

/// 02 面板口径：`2 个节点 + 1 类报文`（外层只放连接符，两个计数各自复数化）。
pub(super) fn field_meta_text() -> String {
  let nodes = emcomm_node_count();
  let traffic = emcomm_traffic_count();
  tf(
    "knowledge.ft8-modes-meta",
    &[
      &tp("knowledge.emcomm-count-nodes", nodes, &[&nodes.to_string()]),
      &tp(
        "knowledge.emcomm-count-traffic",
        traffic,
        &[&traffic.to_string()],
      ),
    ],
  )
}

/// 03 面板口径：`4 条 · 3 个波段 · 中国口径`。
pub(super) fn freq_meta_text() -> String {
  let freqs = emcomm_freq_count();
  let bands = emcomm_band_count();
  tf(
    "log.labels-qsos-pages",
    &[
      &tp("exam.formula-item-count", freqs, &[&freqs.to_string()]),
      &tp("knowledge.rt-band-count", bands, &[&bands.to_string()]),
      &t("knowledge.emcomm-freq-scope"),
    ],
  )
}

/// 03 面板脚注：`7.050 / 7.060 共用一条说明，合计 4 条频率、5 个频值…`。
pub(super) fn freq_foot_text() -> String {
  let freqs = emcomm_freq_count();
  let values = emcomm_freq_value_count();
  tf(
    "knowledge.emcomm-freq-foot",
    &[
      &tp("knowledge.emcomm-count-freqs", freqs, &[&freqs.to_string()]),
      &tp(
        "knowledge.emcomm-count-values",
        values,
        &[&values.to_string()],
      ),
    ],
  )
}

/// 04 面板口径：`5 条 · 首条总则 + 四条纪律`。
pub(super) fn rules_meta_text() -> String {
  let count = emcomm_rule_count();
  tp("knowledge.emcomm-rules-meta", count, &[&count.to_string()])
}

/// NTS 报头表角标：`8 个字段`（复用报头索引的字段计数词条）。
pub(super) fn sheet_count_text() -> String {
  let fields = EMCOMM_NTS_META.fields.len();
  // 报头固定八段（恒大于 1），不随状态变化，直接用 tf 取整句。
  tf("knowledge.rg-index-fields", &[&fields.to_string()])
}

/// 一个波段的频点条数：`1 条` / `2 条`（复用公式页的条目计数）。
pub(super) fn band_count_text(count: usize) -> String {
  tp("exam.formula-item-count", count, &[&count.to_string()])
}

/// 波段分组的读屏名：`VHF 波段频点`。
pub(super) fn band_aria_text(band: &str) -> String {
  let count = emcomm_band_freq_count(band);
  tp("knowledge.emcomm-band-aria", count, &[band])
}

/// 频点清单的读屏名：`VHF 频点清单`。
pub(super) fn plates_aria_text(band: &str) -> String {
  tf("knowledge.emcomm-plates-aria", &[band])
}

/// 波段头部的用途与模式：`应急呼叫常用` 或 `应急通信常用 · LSB`。
pub(super) fn band_use_text(band: &str) -> String {
  let Some((usage, mode)) = emcomm_band_usage(band) else {
    return String::new();
  };
  let usage = freq_usage_text(usage);
  match mode {
    Some(mode) => pair(&usage, mode),
    None => usage,
  }
}

/// 组织的地域 / 类型标签（core 中文）→ 三语词条键。
pub(super) const ORG_SCOPE_ENTRIES: [(&str, &str); 3] = [
  ("美国 · 应急服务", "knowledge.emcomm-scope-ares"),
  ("美国 · 民间应急", "knowledge.emcomm-scope-races"),
  ("通用术语", "knowledge.emcomm-scope-generic"),
];

/// 现场节点摘词（core 中文）→ 三语词条键。
pub(super) const NODE_KEY_ENTRIES: [(&str, &str); 5] = [
  ("灾害现场 ↔ 指挥中心", "knowledge.emcomm-key-sitelink"),
  ("电池供电", "knowledge.emcomm-key-battery"),
  ("便携架设", "knowledge.emcomm-key-portable"),
  ("大范围覆盖", "knowledge.emcomm-key-coverage"),
  ("现场指挥关键", "knowledge.emcomm-key-command"),
];

/// NTS 报头八段字段名（core 中文）→ 三语词条键（序号 / 优先级 / 地点 / 时间 / 日期复用既有词条）。
pub(super) const NTS_FIELD_ENTRIES: [(&str, &str); 8] = [
  ("序号", "contest.serial"),
  ("优先级", "tools.radiogram-precedence"),
  ("处理指示", "knowledge.emcomm-field-handling"),
  ("发起台", "knowledge.emcomm-field-origin"),
  ("校验", "knowledge.emcomm-field-check"),
  ("地点", "tools.radiogram-place"),
  ("时间", "log.time"),
  ("日期", "log.date"),
];

/// NTS 报文尾部三段（core 中文）→ 三语词条键（正文复用报文页词条）。
pub(super) const NTS_TAIL_ENTRIES: [(&str, &str); 3] = [
  ("收件人地址", "knowledge.emcomm-tail-address"),
  ("正文", "tools.radiogram-body"),
  ("署名", "knowledge.emcomm-tail-signature"),
];

/// 频率用途（core 中文）→ 三语词条键。
pub(super) const FREQ_USAGE_ENTRIES: [(&str, &str); 2] = [
  ("应急呼叫常用", "knowledge.emcomm-use-calling"),
  ("应急通信常用", "knowledge.emcomm-use-traffic"),
];

/// 值班要点短标签（core 中文）→ 三语词条键（优先级 / 电源 / 日志复用既有词条）。
pub(super) const RULE_TAG_ENTRIES: [(&str, &str); 5] = [
  ("总则", "knowledge.emcomm-tag-command"),
  ("优先级", "tools.radiogram-precedence"),
  ("电源", "knowledge.pw-node-source"),
  ("演练", "knowledge.emcomm-tag-drill"),
  ("日志", "radio.log"),
];

/// 组织地域 / 类型标签翻成当前语言；未知值原样返回。
pub(super) fn org_scope_text(value: &str) -> String {
  excerpt_key(&ORG_SCOPE_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// 现场节点摘词翻成当前语言；未知值原样返回。
pub(super) fn node_key_text(value: &str) -> String {
  excerpt_key(&NODE_KEY_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// NTS 报头字段名翻成当前语言；未知值原样返回。
pub(super) fn nts_field_text(value: &str) -> String {
  excerpt_key(&NTS_FIELD_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// NTS 报文尾部字段名翻成当前语言；未知值原样返回。
pub(super) fn nts_tail_text(value: &str) -> String {
  excerpt_key(&NTS_TAIL_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// 频率用途翻成当前语言；未知值原样返回。
pub(super) fn freq_usage_text(value: &str) -> String {
  excerpt_key(&FREQ_USAGE_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// 值班要点短标签翻成当前语言；未知值原样返回。
pub(super) fn rule_tag_text(value: &str) -> String {
  excerpt_key(&RULE_TAG_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}
