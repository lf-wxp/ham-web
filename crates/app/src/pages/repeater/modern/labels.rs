//! 页面文案与派生：计数、读数、面板 meta 与查询流程的值全部由
//! `ham_web_core::repeater` 的常量 / 集合长度与共享查询状态派生，不写死演示读数；
//! 读数 1 小注是设计板 `RPT_READOUT` 的短词词条（不是核心概念全称）。
//! 只显示计数的文案走不克隆行的 `filtered_count_with`，不把整批结果复制一遍。
//!
//! 只在响应式闭包内取词（原地切换语言时可见与读屏文案一起更新）。

use ham_web_core::chirp_csv::SkipCounts;
use ham_web_core::repeater::{
  DIGITAL_GATEWAYS, INTERNET_GATEWAYS, QUERY_CACHE_DAYS, QUERY_MAX_RESULTS, REPEATER_CONCEPTS,
  digital_hotspot_count, digital_protocol_count,
};
use ham_web_core::repeater_horizon::MAX_HEIGHT_M;
use leptos::prelude::*;

use super::super::lookup::RepeaterLookupState;
use crate::i18n::{pair, t, tf, tp};

/// 页头计数行：`4 概念 · 4 数字中继 · 3 互联网网关 · 1 查询台`。
pub(super) fn head_count_text() -> String {
  let concepts = REPEATER_CONCEPTS.len();
  let digital = DIGITAL_GATEWAYS.len();
  let gateways = INTERNET_GATEWAYS.len();
  let desk = 1usize;
  let concepts_text = tp(
    "knowledge.mdm-concept-count",
    concepts,
    &[&concepts.to_string()],
  );
  let digital_text = tp(
    "knowledge.rpt-count-digital",
    digital,
    &[&digital.to_string()],
  );
  let gateways_text = tp(
    "knowledge.rpt-count-gateways",
    gateways,
    &[&gateways.to_string()],
  );
  let desk_text = tp("knowledge.rpt-count-desk", desk, &[&desk.to_string()]);
  pair(
    &pair(&concepts_text, &digital_text),
    &pair(&gateways_text, &desk_text),
  )
}

/// 读数 1 小注：`异频 / 频差 / 亚音 / 回波`（设计板 `RPT_READOUT` 的短词，与概念卡的全称区分）。
pub(super) fn readout_principles_note() -> String {
  t("knowledge.rpt-readout-principles-note")
}

/// 读数 2 小注：`3 协议 + 1 热点`。
pub(super) fn readout_digital_note() -> String {
  let protocols = digital_protocol_count();
  let hotspots = digital_hotspot_count();
  tf(
    "knowledge.ft8-modes-meta",
    &[
      &tp(
        "knowledge.dcm-protocol-count",
        protocols,
        &[&protocols.to_string()],
      ),
      &tp(
        "knowledge.rpt-count-hotspots",
        hotspots,
        &[&hotspots.to_string()],
      ),
    ],
  )
}

/// 读数 3 小注：`EchoLink · IRLP · AllStar`（网关名是专有名词，不翻译）。
pub(super) fn readout_gateways_note() -> String {
  INTERNET_GATEWAYS
    .iter()
    .map(|(name, _)| *name)
    .collect::<Vec<_>>()
    .join(" · ")
}

/// 读数 4 小注：`RepeaterBook · 7 天缓存`。
pub(super) fn readout_desk_note() -> String {
  tf(
    "knowledge.rpt-readout-desk-note",
    &[&QUERY_CACHE_DAYS.to_string()],
  )
}

/// 数据管线第二行右侧：`7 天缓存 · 最多 500 条`。
pub(super) fn path_cache_text() -> String {
  tf(
    "knowledge.rpt-path-02-note",
    &[
      &QUERY_CACHE_DAYS.to_string(),
      &QUERY_MAX_RESULTS.to_string(),
    ],
  )
}

/// 01 面板 meta：`4 条概念`。
pub(super) fn basics_meta_text() -> String {
  let count = REPEATER_CONCEPTS.len();
  tp("knowledge.aa-primer-meta", count, &[&count.to_string()])
}

/// 02 面板 meta：`4 种 · 3 协议 + 1 热点`。
pub(super) fn net_meta_text() -> String {
  let kinds = DIGITAL_GATEWAYS.len();
  let protocols = digital_protocol_count();
  let hotspots = digital_hotspot_count();
  tf(
    "knowledge.rpt-net-meta",
    &[
      &tp("knowledge.dm-kind-count", kinds, &[&kinds.to_string()]),
      &tp(
        "knowledge.dcm-protocol-count",
        protocols,
        &[&protocols.to_string()],
      ),
      &tp(
        "knowledge.rpt-count-hotspots",
        hotspots,
        &[&hotspots.to_string()],
      ),
    ],
  )
}

/// 04 面板 meta：`3 套`。
pub(super) fn voip_meta_text() -> String {
  let count = INTERNET_GATEWAYS.len();
  tp("knowledge.rpt-count-sets", count, &[&count.to_string()])
}

/// `国家 · 共 N 条`（面板 meta 与查询条计数共用，不克隆结果行）。
fn records_count_text(country: &str, count: usize) -> String {
  tp(
    "radio.records",
    count as u32,
    &[country, &count.to_string()],
  )
}

/// 03 面板 meta：随查询状态变化——未查询 / 查询中 / 查询失败 / `国家 · 共 N 条`。
///
/// `query` 是筛选词的防抖副本（现代风），与结果区共用同一份输入。
pub(super) fn desk_meta_text(state: RepeaterLookupState, query: &str) -> String {
  if state.loading.get() {
    return t("log.looking-up");
  }
  if state.failed.get() {
    return t("knowledge.por-result-failed-tag");
  }
  state.filtered_count_with(query).map_or_else(
    || t("knowledge.rpt-desk-state-idle"),
    |(country, count)| records_count_text(&country, count),
  )
}

/// 查询条右侧的计数：`China · 共 6 条`（随筛选变化）。
pub(super) fn records_text(state: RepeaterLookupState, query: &str) -> String {
  state
    .filtered_count_with(query)
    .map_or_else(String::new, |(country, count)| {
      records_count_text(&country, count)
    })
}

/// 四步流程第 `index` 步的当前值（0–3）。
///
/// 查询失败时后三步回落 `—`：旧结果还留着（可重试），但不再把上一批的条数摆在失败态旁边。
pub(super) fn step_value(state: RepeaterLookupState, index: usize, query: &str) -> String {
  if index == 0 {
    let country = state.country.get().trim().to_owned();
    return if country.is_empty() {
      "—".to_owned()
    } else {
      country
    };
  }
  if state.failed.get() {
    return "—".to_owned();
  }
  let payload = state.payload.with(|p| p.as_ref().map(|p| p.results.len()));
  match index {
    1 => match payload {
      Some(total) => tp(
        "exam.formula-item-count",
        total as u32,
        &[&total.to_string()],
      ),
      None if state.loading.get() => t("log.looking-up"),
      None => "—".to_owned(),
    },
    2 => match (payload, state.filtered_count_with(query)) {
      (Some(total), Some((_, count))) => format!("{count} / {total}"),
      _ => "—".to_owned(),
    },
    _ => match state.summary.get() {
      Some(s) => tp(
        "exam.formula-item-count",
        s.exported as u32,
        &[&s.exported.to_string()],
      ),
      None => "—".to_owned(),
    },
  }
}

/// 导出摘要标题：`已导出 2 条`。
pub(super) fn exported_text(exported: usize) -> String {
  tp(
    "radio.chirp-exported",
    exported as u32,
    &[&exported.to_string()],
  )
}

/// 导出摘要里非零的跳过原因（坏频率 / 停用 / 波段外 / 非标准 CTCSS）。
pub(super) fn skip_lines(skipped: &SkipCounts) -> Vec<String> {
  let mut lines = Vec::new();
  for (count, key) in [
    (skipped.bad_frequency, "radio.chirp-skipped-bad-frequency"),
    (skipped.off_air, "radio.chirp-skipped-off-air"),
    (skipped.out_of_band, "radio.chirp-skipped-out-of-band"),
    (
      skipped.unsupported_tone,
      "radio.chirp-skipped-unsupported-tone",
    ),
  ] {
    if count > 0 {
      lines.push(tp(key, count as u32, &[&count.to_string()]));
    }
  }
  lines
}

/// 03 面板底注：请求时机、缓存与上限、筛选 / 导出 / 地平线口径。
pub(super) fn desk_note_text() -> String {
  tf(
    "knowledge.rpt-desk-note",
    &[
      &QUERY_CACHE_DAYS.to_string(),
      &QUERY_MAX_RESULTS.to_string(),
      &MAX_HEIGHT_M.to_string(),
    ],
  )
}

/// 空串显示成 `—`。
pub(super) fn or_dash(text: &str) -> String {
  if text.is_empty() {
    "—".to_owned()
  } else {
    text.to_owned()
  }
}
