//! 线材与连接器（现代风）：按设计板 `pg_connectors` 落成 S9「连接工作台」（CONNECTOR BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 `9 接头 · 7 电缆 · 16 条工艺 · 64 段文字` /
//! 副标题 / 范围说明 / 四档读法索引 + 340px 接头剖面与安装五步速览）→ 4 项读数 →
//! 01 接头册（三组 9 行 + 0.3–18 GHz 对数上限条）→ 02 电缆册（三组 7 行 + 0–10 mm 外径条 /
//! 结构读数）→ 03 工艺台（6 张选型卡 + 5 步安装）→ 04 故障台（4 张故障卡 + 四站排查顺序）。
//! 页头、读数与 01 接头册在首屏同步挂载，02 / 03 / 04 各包 `Deferred` 让出首帧
//! （占位见 `docs/engineering/performance.md` §2）。
//!
//! 数据口径：9 条接头、7 条电缆、6 条选型、5 条安装、5 条故障与排查来自
//! `ham_web_core::connectors`；阻抗分组、按上限排序、上限条 / 外径条、耦合与结构摘词、
//! 工艺键与排查顺序都由 core 的派生函数摘出。中文原文经 `kt_tracked` 走知识库词典；
//! 接头剖面几何由 `ham_web_core::page_head_svg::cn_cross_geometry` 按宽度重绘。
//! 页面没有筛选 / 搜索 / 存储 / 请求；页尾「自测 3 题」与「相关主题」由路由外壳追加，
//! 设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板与页头签名徽标不进产品页。

mod cable_group;
mod cable_row;
mod cables_panel;
mod conn_group;
mod conn_row;
mod connectors_panel;
mod fault_card;
mod faults_panel;
mod head;
mod head_side;
mod install_step;
mod labels;
mod order_block;
mod page;
mod readouts;
mod select_card;
mod steps_mini;
#[cfg(test)]
mod tests;
mod work_panel;
mod xsection;
mod xsection_svg;

use ham_web_core::connectors::{
  CABLES, CONNECTORS, CableGroup, ConnectorGroup, FAULTS, INSTALL_TIPS, SELECTION_TIPS,
  cable_bench_row, cable_group_count, cable_group_rows, cn_segment_count, cn_tip_count,
  connector_group_count,
};
use ham_web_core::related::RELATED;

use crate::data::core_text_tracked;
use crate::i18n::{tf, tp};
use crate::kit_modern::instrument_parts::ReadPathItem;

pub(crate) use page::ModernConnectorsPage;

/// 页头领域标签（阻抗范围，不译）。
pub(super) const CN_IMPEDANCE_TAG: &str = "50 Ω / 75 Ω";

pub(super) const READPATH: [ReadPathItem; 4] = [
  ("01", "knowledge.cn-readpath-connectors", "blue"),
  ("02", "knowledge.cn-readpath-cables", "gold"),
  ("03", "knowledge.cn-readpath-work", "green"),
  ("04", "knowledge.cn-readpath-faults", "red"),
];

/// 一组接头 / 电缆的展示元数据（顺序与 `ConnectorGroup::ALL` / `CableGroup::ALL` 一致）。
pub(super) struct GroupMeta {
  /// 组名词条键。
  pub name: &'static str,
  /// 等宽英文小标词条键。
  pub en: &'static str,
  /// 色相键。
  pub tone: &'static str,
  /// 右侧列头词条键。
  pub read_head: &'static str,
  /// 组头下的小注词条键。
  pub hint: &'static str,
}

pub(super) const CONN_GROUP_META: [GroupMeta; 3] = [
  GroupMeta {
    name: "knowledge.cn-group-rf50",
    en: "knowledge.cn-group-rf50-en",
    tone: "blue",
    read_head: "knowledge.cn-colhead-limit-log",
    hint: "knowledge.cn-hint-rf50",
  },
  GroupMeta {
    name: "knowledge.cn-group-video75",
    en: "knowledge.cn-group-video75-en",
    tone: "gold",
    read_head: "knowledge.cn-colhead-limit",
    hint: "knowledge.cn-hint-video75",
  },
  GroupMeta {
    name: "knowledge.cn-group-nonrf",
    en: "knowledge.cn-group-nonrf-en",
    tone: "red",
    read_head: "knowledge.cn-colhead-limit",
    hint: "knowledge.cn-hint-nonrf",
  },
];

pub(super) const CABLE_GROUP_META: [GroupMeta; 3] = [
  GroupMeta {
    name: "knowledge.fl-group-coax50",
    en: "knowledge.fl-group-coax50-en",
    tone: "blue",
    read_head: "knowledge.cn-colhead-od",
    hint: "knowledge.cn-hint-coax50",
  },
  GroupMeta {
    name: "knowledge.cn-group-cable75",
    en: "knowledge.fl-group-coax75-en",
    tone: "gold",
    read_head: "knowledge.cn-colhead-z-shield",
    hint: "knowledge.cn-hint-cable75",
  },
  GroupMeta {
    name: "knowledge.fl-group-balanced",
    en: "knowledge.fl-group-balanced-en",
    tone: "green",
    read_head: "knowledge.cn-colhead-z-dielectric",
    hint: "knowledge.cn-hint-balanced",
  },
];

const _: () = assert!(CONN_GROUP_META.len() == ConnectorGroup::ALL.len());
const _: () = assert!(CABLE_GROUP_META.len() == CableGroup::ALL.len());

fn conn_group_index(group: ConnectorGroup) -> usize {
  match group {
    ConnectorGroup::Rf50 => 0,
    ConnectorGroup::Video75 => 1,
    ConnectorGroup::NonRf => 2,
  }
}

pub(super) fn conn_group_meta(group: ConnectorGroup) -> &'static GroupMeta {
  &CONN_GROUP_META[conn_group_index(group)]
}

fn cable_group_index(group: CableGroup) -> usize {
  match group {
    CableGroup::Coax50 => 0,
    CableGroup::Video75 => 1,
    CableGroup::Balanced => 2,
  }
}

pub(super) fn cable_group_meta(group: CableGroup) -> &'static GroupMeta {
  &CABLE_GROUP_META[cable_group_index(group)]
}

/// 某条电缆的两位序号（`01`–`07`，按 `CABLES` 源顺序）。
pub(super) fn cable_position_no(index: usize) -> String {
  format!("{:02}", index + 1)
}

/// 页头接头数：`9 接头`。
pub(super) fn connector_count_text() -> String {
  let count = CONNECTORS.len();
  tp(
    "knowledge.cn-count-connectors",
    count,
    &[&count.to_string()],
  )
}

/// 页头电缆数：`7 电缆`。
pub(super) fn cable_count_text() -> String {
  let count = CABLES.len();
  tp("knowledge.cn-count-cables", count, &[&count.to_string()])
}

/// 页头工艺条数：`16 条工艺`。
pub(super) fn tip_count_text() -> String {
  let count = cn_tip_count();
  tp("knowledge.cn-count-tips", count, &[&count.to_string()])
}

/// 页头文字段数：`64 段文字`。
pub(super) fn segment_count_text() -> String {
  let count = cn_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

pub(super) fn kind_count_text(count: usize) -> String {
  tp("knowledge.dm-kind-count", count, &[&count.to_string()])
}

fn group_meta_text(rows: usize, groups: usize) -> String {
  format!(
    "{} · {}",
    kind_count_text(rows),
    tp("common.group-count", groups, &[&groups.to_string()]),
  )
}

/// 01 面板口径：`9 种 · 3 组`。
pub(super) fn connectors_meta_text() -> String {
  group_meta_text(CONNECTORS.len(), ConnectorGroup::ALL.len())
}

/// 02 面板口径：`7 种 · 3 组`。
pub(super) fn cables_meta_text() -> String {
  group_meta_text(CABLES.len(), CableGroup::ALL.len())
}

/// 03 面板口径：`6 条选型 + 5 步安装`。
pub(super) fn work_meta_text() -> String {
  tf(
    "knowledge.cn-work-meta",
    &[
      &SELECTION_TIPS.len().to_string(),
      &INSTALL_TIPS.len().to_string(),
    ],
  )
}

/// 04 面板口径：`4 故障 + 1 排查顺序`（故障卡数 = `FAULT_META`，排查顺序条数由 `FAULTS` 余下条目派生）。
pub(super) fn faults_meta_text() -> String {
  let cards = FAULTS.len().saturating_sub(1);
  let order = FAULTS.len() - cards;
  tf(
    "knowledge.cn-fault-meta",
    &[&cards.to_string(), &order.to_string()],
  )
}

/// 03 选型小节计数：`6 条 · 先定频率、位置与阻抗`。
pub(super) fn select_subcount_text() -> String {
  tf(
    "knowledge.cn-select-subcount",
    &[&SELECTION_TIPS.len().to_string()],
  )
}

/// 03 安装小节计数：`5 步 · 从焊接到复测`。
pub(super) fn install_subcount_text() -> String {
  tf(
    "knowledge.cn-install-subcount",
    &[&INSTALL_TIPS.len().to_string()],
  )
}

/// 页头范围说明（已按清理口径改写）。
pub(super) fn scope_text() -> String {
  tf(
    "knowledge.cn-scope",
    &[
      &CONNECTORS.len().to_string(),
      &CABLES.len().to_string(),
      &SELECTION_TIPS.len().to_string(),
      &INSTALL_TIPS.len().to_string(),
      &FAULTS.len().to_string(),
    ],
  )
}

/// 4 项读数第一条说明：`7 × 50Ω · 1 × 75Ω · 1 非射频`。
pub(super) fn readout_connectors_sub() -> String {
  let rf50 = connector_group_count(ConnectorGroup::Rf50);
  let video75 = connector_group_count(ConnectorGroup::Video75);
  let nonrf = connector_group_count(ConnectorGroup::NonRf);
  tf(
    "knowledge.cn-readout-connectors-sub",
    &[&rf50.to_string(), &video75.to_string(), &nonrf.to_string()],
  )
}

/// 4 项读数第二条说明：`5 × 50Ω · 1 × 75Ω · 1 平衡`。
pub(super) fn readout_cables_sub() -> String {
  let coax50 = cable_group_count(CableGroup::Coax50);
  let video75 = cable_group_count(CableGroup::Video75);
  let balanced = cable_group_count(CableGroup::Balanced);
  tf(
    "knowledge.fl-readout-lines-sub",
    &[
      &coax50.to_string(),
      &video75.to_string(),
      &balanced.to_string(),
    ],
  )
}

/// 4 项读数第三条说明：`6 选型 · 5 安装 · 5 故障与排查`。
pub(super) fn readout_tips_sub() -> String {
  tf(
    "knowledge.cn-readout-tips-sub",
    &[
      &SELECTION_TIPS.len().to_string(),
      &INSTALL_TIPS.len().to_string(),
      &FAULTS.len().to_string(),
    ],
  )
}

/// 50 Ω 同轴组头小注：`5 条标出外径`（条数由有外径读数的行数派生）。
pub(super) fn coax50_hint_text() -> String {
  let rows = cable_group_rows(CableGroup::Coax50);
  let with_od = rows
    .iter()
    .filter(|&&index| cable_bench_row(index).is_some_and(|row| row.od_mm.is_some()))
    .count();
  tf("knowledge.cn-hint-coax50", &[&with_od.to_string()])
}

/// `core::related::RELATED['/connectors']` 的登记条目。
pub(super) fn related_items() -> &'static [(&'static str, &'static str)] {
  RELATED
    .iter()
    .find(|(route, _)| *route == "/connectors")
    .map_or(&[], |(_, items)| *items)
}

/// 相关主题条数（`3 条相关`）。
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
