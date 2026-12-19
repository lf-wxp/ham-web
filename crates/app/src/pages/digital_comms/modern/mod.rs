//! 数字通信原理（现代风）：按设计板 `pg_digital_comms` 落成 S9「数字链路台」（DIGITAL LINK BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 / 副标题 / 范围说明 +
//! 静态标签与 320px 星座监看 BPSK / QPSK / 16QAM）→ 概念对读（8 概念配成 4 组）
//! → 调制阶梯（7 方式按每符号比特 1→4 排成四档）→ 公式尺（5 条，香农通栏 +
//! 2×2 方向图）→ 编码谱系（检错 2 / 纠错 4 / 抗突发 1 三族）→ 弱信号协议
//! （短帧 3 / 长积分 2 两组）→ 数字链路（发端 4 → 无线信道 → 收端 2）→
//! 要点（5 行序号 + 派生标签 + 原文）。
//!
//! 数据口径：8 条概念、7 条方式、5 条公式、7 条编码、5 个弱信号协议、6 步链路
//! 与 5 条要点全部来自 `ham_web_core::digital_comms`（编译期常量）；中文原文经
//! `kt_tracked` 走知识库词典。概念配对、每符号比特分组、编码三族、弱信号两组、
//! 链路两侧与星座 / 波形 / 曲线示意都是呈现派生，原文整句仍完整显示；所有计数
//! 由数组长度派生。页面无输入 / 判分 / 筛选 / 存储 / 请求；页尾「自测 3 题」与
//! 「相关主题」仍由路由外壳追加；设计板专用的版式状态 / 数据契约 / 族级参考 /
//! 页尾位置面板不进产品页。

mod chain_card;
mod chain_panel;
mod chain_row;
mod code_glyph;
mod coding_family;
mod coding_panel;
mod coding_row;
mod constellation_glyph;
mod formula_card;
mod formula_glyph;
mod formulas_panel;
mod head;
mod ladder_panel;
mod monitor;
mod page;
mod pair_card;
mod pair_node;
mod pairs_panel;
mod panel_foot;
mod scheme_glyph;
mod scheme_row;
mod tier_group;
mod tips_panel;
mod wave_glyph;
mod weak_card;
mod weak_group;
mod weak_panel;

use ham_web_core::digital_comms::{
  CHANNEL_CODING, CONCEPT_PAIRS, ChainSide, CodingFamily, DIGITAL_CONCEPTS, DIGITAL_FORMULAS,
  DIGITAL_SCHEMES, DIGITAL_STEPS, DIGITAL_TIPS, FORMULA_KINDS, FormulaKind, SCHEME_TIERS,
  WEAK_SIGNAL_PROTOCOLS, WeakGroup,
};

use crate::i18n::{pair, t, tf, tp};

pub(crate) use page::ModernDigitalCommsPage;

/// 四组概念对读的连接语词条（顺序与 `CONCEPT_PAIRS` 一致）。
pub(super) const PAIR_LINK_KEYS: [&str; CONCEPT_PAIRS.len()] = [
  "knowledge.dcm-pair-link-unit",
  "knowledge.dcm-pair-link-rate",
  "knowledge.dcm-pair-link-quality",
  "knowledge.dcm-pair-link-limit",
];

/// 四组对读的左轨色：单位蓝 / 换算绿 / 质量金 / 上限行动色。
pub(super) const PAIR_TONES: [&str; CONCEPT_PAIRS.len()] = ["blue", "green", "gold", "accent"];

/// 8 个概念的角色标签（下标与 `DIGITAL_CONCEPTS` 一一对应）。
pub(super) const CONCEPT_ROLE_KEYS: [&str; DIGITAL_CONCEPTS.len()] = [
  "knowledge.dcm-role-unit",
  "knowledge.dcm-role-unit",
  "knowledge.conversion",
  "knowledge.conversion",
  "home.prop-quality",
  "knowledge.dcm-role-mapping",
  "knowledge.dcm-role-error",
  "knowledge.dcm-role-limit",
];

/// 一档阶梯的色轨与派生组注。
pub(super) struct TierMeta {
  pub tone: &'static str,
  pub note_key: &'static str,
}

/// 四档阶梯的展示信息（下标与 `SCHEME_TIERS` 对应）。
pub(super) const TIER_META: [TierMeta; SCHEME_TIERS.len()] = [
  TierMeta {
    tone: "blue",
    note_key: "knowledge.dcm-tier-one-note",
  },
  TierMeta {
    tone: "green",
    note_key: "knowledge.dcm-tier-two-note",
  },
  TierMeta {
    tone: "gold",
    note_key: "knowledge.dcm-tier-three-note",
  },
  TierMeta {
    tone: "accent",
    note_key: "knowledge.dcm-tier-four-note",
  },
];

/// 编码一族的展示信息。
pub(super) struct FamilyMeta {
  pub name_key: &'static str,
  pub en: &'static str,
  pub tone: &'static str,
  pub note_key: &'static str,
}

/// 三族展示信息（下标与 `CodingFamily::ALL` 对应）。
pub(super) const CODING_FAMILY_META: [FamilyMeta; CodingFamily::ALL.len()] = [
  FamilyMeta {
    name_key: "knowledge.dcm-family-detect",
    en: "DETECT",
    tone: "gold",
    note_key: "knowledge.dcm-family-detect-note",
  },
  FamilyMeta {
    name_key: "knowledge.dcm-family-correct",
    en: "CORRECT",
    tone: "green",
    note_key: "knowledge.dcm-family-correct-note",
  },
  FamilyMeta {
    name_key: "knowledge.dcm-family-burst",
    en: "INTERLEAVE",
    tone: "violet",
    note_key: "knowledge.dcm-family-burst-note",
  },
];

/// 弱信号一组的展示信息。
pub(super) struct WeakMeta {
  pub name_key: &'static str,
  pub en: &'static str,
  pub note_key: &'static str,
}

/// 两组展示信息（下标与 `WeakGroup::ALL` 对应）。
pub(super) const WEAK_GROUP_META: [WeakMeta; WeakGroup::ALL.len()] = [
  WeakMeta {
    name_key: "knowledge.dcm-weak-group-short",
    en: "SHORT FRAME · ≤ 15 S",
    note_key: "knowledge.dcm-weak-short-note",
  },
  WeakMeta {
    name_key: "knowledge.dcm-weak-group-long",
    en: "LONG INTEGRATION · ≥ 30 S",
    note_key: "knowledge.dcm-weak-long-note",
  },
];

/// 五条要点的派生标签（下标与 `DIGITAL_TIPS` 对应）。
pub(super) const TIP_TAG_KEYS: [&str; DIGITAL_TIPS.len()] = [
  "knowledge.dcm-tip-tag-limit",
  "knowledge.dcm-tip-tag-comparison",
  "knowledge.dcm-tip-tag-redundancy",
  "knowledge.dcm-tip-tag-sync",
  "knowledge.dcm-role-unit",
];

/// 带数量的词条种类。`tp` 的 key 保持字面量，`check-i18n` 靠它核对复数变体。
#[derive(Clone, Copy)]
pub(super) enum CountKind {
  Concept,
  Scheme,
  Formula,
  Coding,
  WeakSignal,
  Protocol,
  Chain,
  Step,
  Tip,
  Item,
  PairGroup,
}

/// 按当前语言选复数词形并填入唯一的 `{}`。
pub(super) fn count_text(kind: CountKind, count: usize) -> String {
  let n = count.to_string();
  match kind {
    CountKind::Concept => tp("knowledge.mdm-concept-count", count, &[&n]),
    CountKind::Scheme => tp("knowledge.mdt-scheme-count", count, &[&n]),
    CountKind::Formula => tp("knowledge.dcm-formula-count", count, &[&n]),
    CountKind::Coding => tp("knowledge.dcm-coding-count", count, &[&n]),
    CountKind::WeakSignal => tp("knowledge.dcm-weak-count", count, &[&n]),
    CountKind::Protocol => tp("knowledge.dcm-protocol-count", count, &[&n]),
    CountKind::Chain => tp("knowledge.dcm-chain-count", count, &[&n]),
    CountKind::Step => tp("knowledge.dcm-step-count", count, &[&n]),
    CountKind::Tip => tp("knowledge.lc-tip-count", count, &[&n]),
    CountKind::Item => tp("exam.formula-item-count", count, &[&n]),
    CountKind::PairGroup => tp("knowledge.dcm-pairs-meta-tail", count, &[&n]),
  }
}

/// 页头读数：`8 概念 · 7 方式 · 5 公式 · 7 编码 · 5 弱信号 · 6 链路 · 5 要点`。
pub(super) fn summary_text() -> String {
  pair(
    &pair(
      &pair(
        &pair(
          &pair(
            &pair(
              &count_text(CountKind::Concept, DIGITAL_CONCEPTS.len()),
              &count_text(CountKind::Scheme, DIGITAL_SCHEMES.len()),
            ),
            &count_text(CountKind::Formula, DIGITAL_FORMULAS.len()),
          ),
          &count_text(CountKind::Coding, CHANNEL_CODING.len()),
        ),
        &count_text(CountKind::WeakSignal, WEAK_SIGNAL_PROTOCOLS.len()),
      ),
      &count_text(CountKind::Chain, DIGITAL_STEPS.len()),
    ),
    &count_text(CountKind::Tip, DIGITAL_TIPS.len()),
  )
}

/// 概念对读面板头口径：`8 概念 · 4 组 · 逐字照录`。
pub(super) fn pairs_meta_text() -> String {
  pair(
    &count_text(CountKind::Concept, DIGITAL_CONCEPTS.len()),
    &count_text(CountKind::PairGroup, CONCEPT_PAIRS.len()),
  )
}

/// 概念对读脚注：概念条数由数组长度派生。
pub(super) fn pairs_foot_text() -> String {
  tf(
    "knowledge.dcm-pairs-foot",
    &[&DIGITAL_CONCEPTS.len().to_string()],
  )
}

/// 调制阶梯面板头口径：`7 方式 · 每符号 1 → 4 bit · 按原文分组`。
pub(super) fn ladder_meta_text() -> String {
  pair(
    &count_text(CountKind::Scheme, DIGITAL_SCHEMES.len()),
    &t("knowledge.dcm-ladder-meta-tail"),
  )
}

/// 公式尺面板头口径：`5 条 · 香农通栏 · 其余 2×2`。
pub(super) fn formulas_meta_text() -> String {
  pair(
    &count_text(CountKind::Item, DIGITAL_FORMULAS.len()),
    &t("knowledge.dcm-formulas-meta-tail"),
  )
}

/// 编码谱系面板头口径：`7 条 · 检错 2 · 纠错 4 · 抗突发 1`。
pub(super) fn coding_meta_text() -> String {
  let total = CHANNEL_CODING.len();
  let counts = CodingFamily::ALL.map(|family| family.rows().len().to_string());
  tp(
    "knowledge.dcm-coding-meta",
    total,
    &[&total.to_string(), &counts[0], &counts[1], &counts[2]],
  )
}

/// 弱信号面板头口径：`5 协议 · 短帧 3 · 长积分 2`。
pub(super) fn weak_meta_text() -> String {
  let total = WEAK_SIGNAL_PROTOCOLS.len();
  let counts = WeakGroup::ALL.map(|group| group.rows().len().to_string());
  tp(
    "knowledge.dcm-weak-meta",
    total,
    &[&total.to_string(), &counts[0], &counts[1]],
  )
}

/// 链路面板头口径：`6 步 · 发端 4 → 无线信道 → 收端 2`。
pub(super) fn chain_meta_text() -> String {
  let tx = ChainSide::Tx.rows().len().to_string();
  let rx = ChainSide::Rx.rows().len().to_string();
  pair(
    &count_text(CountKind::Step, DIGITAL_STEPS.len()),
    &tf("knowledge.dcm-chain-meta-tail", &[&tx, &rx]),
  )
}

/// 链路脚注：发端 / 收端分组与无线信道位置是呈现派生。
pub(super) fn chain_foot_text() -> String {
  t("knowledge.dcm-chain-foot")
}

/// 要点面板头语义：`5 条 · 原文顺序`（复用现有词条）。
pub(super) fn tips_notes_meta_text() -> String {
  let n = DIGITAL_TIPS.len().to_string();
  tp("knowledge.lc-notes-meta", DIGITAL_TIPS.len(), &[&n])
}

/// 公式图形种类（与 `DIGITAL_FORMULAS` 同序）。
pub(super) fn formula_kind(index: usize) -> FormulaKind {
  FORMULA_KINDS[index]
}

/// 要点脚注：标签词条与正文条数。
pub(super) fn tips_foot_text() -> String {
  let tags = TIP_TAG_KEYS.map(t);
  let n = DIGITAL_TIPS.len().to_string();
  tp(
    "knowledge.dcm-tips-foot",
    DIGITAL_TIPS.len(),
    &[&tags[0], &tags[1], &tags[2], &tags[3], &tags[4], &n],
  )
}

#[cfg(test)]
mod tests {
  use super::*;
  use ham_web_core::digital_comms::{ChainSide, Scheme};

  #[test]
  fn counts_match_the_core_tables() {
    assert_eq!(
      summary_text(),
      "8 概念 · 7 方式 · 5 公式 · 7 编码 · 5 弱信号 · 6 链路 · 5 要点"
    );
    assert_eq!(pairs_meta_text(), "8 概念 · 4 组 · 逐字照录");
    assert_eq!(ladder_meta_text(), "7 方式 · 每符号 1 → 4 bit · 按原文分组");
    assert_eq!(formulas_meta_text(), "5 条 · 香农通栏 · 其余 2×2");
    assert_eq!(coding_meta_text(), "7 条 · 检错 2 · 纠错 4 · 抗突发 1");
    assert_eq!(weak_meta_text(), "5 协议 · 短帧 3 · 长积分 2");
    assert_eq!(chain_meta_text(), "6 步 · 发端 4 → 无线信道 → 收端 2");
    assert_eq!(tips_notes_meta_text(), "5 条 · 原文顺序");
  }

  #[test]
  fn footnotes_derive_their_counts_from_core() {
    assert!(pairs_foot_text().contains("8 条术语"));
    assert!(chain_foot_text().contains("前四步"));
    assert!(chain_foot_text().contains("后两步"));
    assert!(chain_foot_text().contains("六个步骤名"));
    assert_eq!(
      tips_foot_text(),
      "标签（极限 / 比较口径 / 冗余 / 同步 / 单位）是呈现派生；5 条正文逐字照录原文，顺序不变。"
    );
  }

  #[test]
  fn concept_roles_keep_core_order_and_terms() {
    assert_eq!(CONCEPT_ROLE_KEYS.len(), DIGITAL_CONCEPTS.len());
    let roles: Vec<String> = CONCEPT_ROLE_KEYS.iter().map(|key| t(key)).collect();
    assert_eq!(
      roles,
      [
        "单位", "单位", "换算", "换算", "质量", "映射", "误差", "上限"
      ]
    );
    assert_eq!(DIGITAL_CONCEPTS[0].0, "比特 Bit");
    assert_eq!(DIGITAL_CONCEPTS[7].0, "香农极限 Shannon");
  }

  #[test]
  fn pair_meta_and_tones_stay_aligned_with_core_pairs() {
    assert_eq!(PAIR_LINK_KEYS.len(), CONCEPT_PAIRS.len());
    assert_eq!(PAIR_TONES.len(), CONCEPT_PAIRS.len());
    let links: Vec<String> = PAIR_LINK_KEYS.iter().map(|key| t(key)).collect();
    assert_eq!(
      links,
      [
        "最小单位 → 一次波形",
        "符号率 × log₂M → 比特率",
        "质量口径 ↔ 符号密度",
        "误差来源 ↔ 速率上限",
      ]
    );
  }

  #[test]
  fn tier_families_and_tags_stay_aligned_with_core() {
    assert_eq!(TIER_META.len(), SCHEME_TIERS.len());
    let tones: Vec<&str> = TIER_META.iter().map(|meta| meta.tone).collect();
    assert_eq!(tones, ["blue", "green", "gold", "accent"]);
    let notes: Vec<String> = TIER_META.iter().map(|meta| t(meta.note_key)).collect();
    assert_eq!(
      notes,
      [
        "四种方式都只传 1 bit / 符号",
        "四相位，原文：频谱效率翻倍",
        "八相位，原文：对相位噪声更敏感",
        "幅度 + 相位同时承载信息",
      ]
    );
    assert_eq!(TIER_META.len(), SCHEME_TIERS.len());
    assert_eq!(
      SCHEME_TIERS[0].schemes,
      &[Scheme::Ask, Scheme::Bpsk, Scheme::Fsk, Scheme::Msk]
    );
    assert_eq!(CODING_FAMILY_META.len(), CodingFamily::ALL.len());
    let names: Vec<String> = CODING_FAMILY_META
      .iter()
      .map(|meta| t(meta.name_key))
      .collect();
    assert_eq!(names, ["检错", "纠错", "抗突发"]);
    assert_eq!(WEAK_GROUP_META.len(), WeakGroup::ALL.len());
    let weak_names: Vec<String> = WEAK_GROUP_META
      .iter()
      .map(|meta| t(meta.name_key))
      .collect();
    assert_eq!(weak_names, ["短帧", "长积分"]);
    assert_eq!(TIP_TAG_KEYS.len(), DIGITAL_TIPS.len());
    let tags: Vec<String> = TIP_TAG_KEYS.iter().map(|key| t(key)).collect();
    assert_eq!(tags, ["极限", "比较口径", "冗余", "同步", "单位"]);
    assert_eq!(ChainSide::Tx.rows(), &[0, 1, 2, 3]);
    assert_eq!(ChainSide::Rx.rows(), &[4, 5]);
    assert_eq!(formula_kind(0).as_str(), "shannon");
    assert_eq!(formula_kind(4).as_str(), "ber");
    assert_eq!(count_text(CountKind::Protocol, 1), "1 协议");
  }
}
