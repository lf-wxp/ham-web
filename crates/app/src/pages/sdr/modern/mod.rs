//! 软件定义无线电 SDR（现代风）：按设计板 `pg_sdr` 落成 S9「接收台」（SDR STATION）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 / 副标题 / 范围说明 +
//! 318px 频谱 · 瀑布监看与 I/Q 正交环）→ 概念链（5 站：定义 → 采样方法 → 采样架构 →
//! 设备 → 显示，带角色 / 分段 / 形态小图）→ 软件台（接收 4 + 数字模式 1）→
//! 在线收听（4 行 + 站点 / 覆盖 / 方式三列 + SEE ALSO）。
//!
//! 数据口径：14 条条目全部来自 `ham_web_core::sdr::{SDR_CONCEPTS, SDR_SOFTWARE, WEB_SDR}`
//! （编译期常量）；中文原文经 `kt_tracked` 走知识库词典。概念链的角色 / 分段 / 形态图 /
//! 身份色、软件分组与平台标签、在线三列与监看柱只是呈现派生，原文整句仍完整显示；
//! 所有计数由数组长度派生。页面无输入 / 判分 / 筛选 / 存储 / 请求；页尾「自测 3 题」与
//! 「相关主题」仍由路由外壳追加；设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板
//! 与页头签名徽标不进产品页。

mod chain_panel;
mod head;
mod monitor;
mod node;
mod node_glyph;
mod page;
mod software_card;
mod software_group;
mod software_panel;
mod web_field;
mod web_panel;
mod web_row;
mod xref;

use ham_web_core::sdr::{
  SDR_CONCEPTS, SDR_SOFTWARE, SdrChip, SdrRole, SdrSegment, SdrSoftwareGroup, WEB_SDR,
};

use crate::i18n::{t, tf, tp};
use crate::kit_modern::knowledge_parts;

pub(crate) use page::ModernSdrPage;

/// 页头计数的词条种类。`tp` 的 key 保持字面量，`check-i18n` 靠它核对复数变体。
#[derive(Clone, Copy)]
pub(super) enum CountKind {
  Concept,
  Software,
  Online,
}

/// 按当前语言选复数词形并填入唯一的 `{}`。
pub(super) fn count_text(kind: CountKind, count: usize) -> String {
  match kind {
    CountKind::Concept => knowledge_parts::concept_count_text(count),
    CountKind::Software => tp("knowledge.sdr-software-count", count, &[&count.to_string()]),
    CountKind::Online => tf("knowledge.sdr-online-count", &[&count.to_string()]),
  }
}

/// 独立词块让窄屏只在计数之间换行：`5 概念 · 5 软件 · 4 在线`。
pub(super) const SUMMARY: [(CountKind, usize); 3] = [
  (CountKind::Concept, SDR_CONCEPTS.len()),
  (CountKind::Software, SDR_SOFTWARE.len()),
  (CountKind::Online, WEB_SDR.len()),
];

/// 概念链面板头口径：`5 概念 · 从定义到显示`。
pub(super) fn chain_meta_text() -> String {
  let count = SDR_CONCEPTS.len();
  tp("knowledge.sdr-chain-meta", count, &[&count.to_string()])
}

/// 软件台面板头口径：`5 软件 · 接收 4 + 数字模式 1`（两组条数由行下标派生）。
pub(super) fn software_meta_text() -> String {
  let total = SDR_SOFTWARE.len().to_string();
  let receive = SdrSoftwareGroup::Receive.count().to_string();
  let digital = SdrSoftwareGroup::Digital.count().to_string();
  tf("knowledge.sdr-software-meta", &[&total, &receive, &digital])
}

/// 在线收听面板头口径：`4 在线 · 无需本地硬件`。
pub(super) fn web_meta_text() -> String {
  let count = WEB_SDR.len().to_string();
  tf("knowledge.sdr-web-meta", &[&count])
}

/// 概念角色词条键（架构复用 DSP 的「架构」词条，避免重复中文释义）。
pub(super) fn role_key(role: SdrRole) -> &'static str {
  match role {
    SdrRole::Definition => "knowledge.sdr-role-definition",
    SdrRole::Method => "knowledge.sdr-role-method",
    SdrRole::Architecture => "knowledge.dsp-role-architecture",
    SdrRole::Device => "knowledge.sdr-role-device",
    SdrRole::View => "knowledge.sdr-role-view",
  }
}

/// 概念分段词条键（原理 / 硬件复用既有词条）。
pub(super) fn segment_key(segment: SdrSegment) -> &'static str {
  match segment {
    SdrSegment::Principle => "common.principle",
    SdrSegment::Hardware => "knowledge.hardware",
    SdrSegment::Display => "knowledge.sdr-seg-display",
  }
}

/// 软件平台标签文本：只摘原文用词；产品名不翻译，中文词走词条。
pub(super) fn chip_label(chip: SdrChip) -> String {
  match chip {
    SdrChip::Windows => "Windows".to_owned(),
    SdrChip::LinuxMacos => "Linux / macOS".to_owned(),
    SdrChip::CrossPlatform => t("knowledge.sdr-chip-cross-platform"),
    SdrChip::OpenSource => t("knowledge.mdm-license-open"),
    SdrChip::Plugin => t("knowledge.sdr-chip-plugin"),
    SdrChip::WeakDigital => t("knowledge.sdr-chip-weak-digital"),
    SdrChip::Ft8Ft4Jt65 => "FT8 / FT4 / JT65".to_owned(),
  }
}

/// 一组常用软件的组头展示派生（名称 / 英文小标 / 速记 / 区域名 / 卡片种类标签）。
pub(super) struct SoftwareGroupMeta {
  pub name_key: &'static str,
  pub en: &'static str,
  pub note_key: &'static str,
  pub aria_key: &'static str,
  pub kind_key: &'static str,
}

/// 与 `SdrSoftwareGroup::ALL` 同序：接收软件 → 数字模式。
pub(super) const SOFTWARE_GROUP_META: [SoftwareGroupMeta; SdrSoftwareGroup::ALL.len()] = [
  SoftwareGroupMeta {
    name_key: "knowledge.sdr-group-rx",
    en: "RECEIVE",
    note_key: "knowledge.sdr-group-rx-note",
    aria_key: "knowledge.sdr-group-rx",
    // 卡片种类标签「接收」复用既有词条（en Reception / es Recepción）。
    kind_key: "knowledge.atv-tip-tag-4",
  },
  SoftwareGroupMeta {
    name_key: "shell.digital-modes",
    en: "DIGITAL",
    note_key: "knowledge.sdr-group-digital-note",
    aria_key: "knowledge.sdr-group-digital-aria",
    kind_key: "shell.digital-modes",
  },
];

/// 一个软件分组的组头展示派生（下标与 `SdrSoftwareGroup::ALL` 对齐）。
pub(super) fn group_meta(group: SdrSoftwareGroup) -> &'static SoftwareGroupMeta {
  let index = SdrSoftwareGroup::ALL
    .iter()
    .position(|candidate| *candidate == group)
    .unwrap_or(0);
  &SOFTWARE_GROUP_META[index]
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::i18n::t;
  use ham_web_core::sdr::{SDR_NODES, SDR_SOFTWARE_META, SDR_WEB_META};

  #[test]
  fn counts_and_meta_derive_from_the_core_tables() {
    assert_eq!(
      SUMMARY.map(|(kind, count)| count_text(kind, count)),
      ["5 概念", "5 软件", "4 在线"]
    );
    assert_eq!(chain_meta_text(), "5 概念 · 从定义到显示");
    assert_eq!(software_meta_text(), "5 软件 · 接收 4 + 数字模式 1");
    assert_eq!(web_meta_text(), "4 在线 · 无需本地硬件");
  }

  #[test]
  fn meta_tables_stay_aligned_with_the_core_tables() {
    assert_eq!(SOFTWARE_GROUP_META.len(), SdrSoftwareGroup::ALL.len());
    assert_eq!(SDR_NODES.len(), SDR_CONCEPTS.len());
    assert_eq!(SDR_SOFTWARE_META.len(), SDR_SOFTWARE.len());
    assert_eq!(SDR_WEB_META.len(), WEB_SDR.len());

    let role_keys: Vec<&str> = SdrRole::ALL.into_iter().map(role_key).collect();
    let roles: Vec<String> = role_keys.iter().map(|key| t(key)).collect();
    assert_eq!(roles, ["定义", "方法", "架构", "硬件设备", "视图"]);

    let segment_keys: Vec<&str> = SdrSegment::ALL.into_iter().map(segment_key).collect();
    let segments: Vec<String> = segment_keys.iter().map(|key| t(key)).collect();
    assert_eq!(segments, ["原理", "硬件", "显示"]);

    let keys = SOFTWARE_GROUP_META
      .iter()
      .flat_map(|meta| [meta.name_key, meta.note_key, meta.aria_key, meta.kind_key]);
    for key in keys.chain(role_keys).chain(segment_keys) {
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
    }
  }

  #[test]
  fn chips_keep_the_original_wording() {
    let labels: Vec<String> = [
      SdrChip::Windows,
      SdrChip::LinuxMacos,
      SdrChip::CrossPlatform,
      SdrChip::OpenSource,
      SdrChip::Plugin,
      SdrChip::WeakDigital,
      SdrChip::Ft8Ft4Jt65,
    ]
    .into_iter()
    .map(chip_label)
    .collect();
    assert_eq!(
      labels,
      [
        "Windows",
        "Linux / macOS",
        "跨平台",
        "开源",
        "插件",
        "弱信号数字模式",
        "FT8 / FT4 / JT65",
      ]
    );
  }

  #[test]
  fn footnotes_keep_only_reader_facing_caveats() {
    let chain = t("knowledge.sdr-chain-note");
    assert!(chain.contains("不是频谱"));
    assert!(!chain.contains("原文"));
    assert!(!chain.contains("逐字照录"));
    assert!(!chain.contains("core"));
    let scope = t("knowledge.sdr-scope");
    assert!(scope.contains("只做 SDR 速查"));
    assert!(!scope.contains("页尾"));
    let xref = t("knowledge.sdr-xref-note");
    assert!(!xref.contains("core"));
    assert!(!xref.contains("板上"));
    let monitor = t("knowledge.sdr-monitor-note");
    assert!(monitor.contains("示意"));
    assert!(!monitor.contains("业务读数"));
  }
}
