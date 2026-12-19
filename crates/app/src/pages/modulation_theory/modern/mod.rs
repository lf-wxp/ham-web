//! 调制理论（现代风）：按设计板 `pg_modulation` 落成 S9「调制台」（MODULATION BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 / 副标题 / 范围说明 +
//! 静态标签、300px 载波监看 A / f / φ）→ 调制链（6 概念按输入 / 动作 / 输出 /
//! 尺度就位，深度卡整行）→ 调制方式（4 条按被改变参数分幅度 / 频率 / 相位
//! 三组，每行名称 + 参数徽标 + 关键参数 + 波形 / 频谱 + 说明）→ 带宽与频谱
//! （4 条公式 + 频谱布局示意 + 图例）→ FM 四效应（2×2 方向图卡）→ 检波
//! （4 行动作图标 + 适用 + 原理）→ 要点（4 行序号 + 派生标签 + 原文）。
//!
//! 数据口径：6 条概念、4 条方式、4 条带宽、4 条 FM 效应、4 条检波与 4 条要点全部来自
//! `ham_web_core::modulation_theory`（编译期常量）；中文原文经 `kt_tracked` 走知识库
//! 词典。参数分组、调制链角色、波形 / 频谱示意与标签只是呈现派生，原文整句仍完整
//! 显示；所有计数由数组长度派生。页面无输入 / 判分 / 筛选 / 存储 / 请求；页尾
//! 「自测 3 题」与「相关主题」仍由路由外壳追加；设计板专用的版式状态 / 数据契约 /
//! 族级参考 / 页尾位置面板不进产品页。

mod bandwidth_panel;
mod bw_row;
mod chain_node;
mod chain_panel;
mod demod_icon;
mod demod_panel;
mod demod_row;
mod depth_card;
mod fm_card;
mod fm_glyph;
mod fm_panel;
mod head;
mod monitor;
mod page;
mod panel_foot;
mod scheme_glyph;
mod scheme_row;
mod schemes_panel;
mod spectrum_glyph;
mod term_name;
mod tips_panel;
mod wave_glyph;

use ham_web_core::modulation_theory::{
  DEMOD_METHODS, FM_EFFECTS, MOD_BANDWIDTH, MOD_CONCEPTS, MOD_SCHEMES, MOD_TIPS, Scheme,
};

use crate::i18n::{pair, t, tf, tp};

pub(crate) use page::ModernModulationTheoryPage;

/// `MOD_CONCEPTS` 中六个概念的下标：按 core 顺序锁定，重排时单测先红。
pub(super) const CONCEPT_MOD: usize = 0;
pub(super) const CONCEPT_CARRIER: usize = 1;
pub(super) const CONCEPT_BASEBAND: usize = 2;
pub(super) const CONCEPT_ENVELOPE: usize = 3;
pub(super) const CONCEPT_SIDEBAND: usize = 4;
pub(super) const CONCEPT_DEPTH: usize = 5;

/// 调制链上的角色定义：`data-key` 定位网格，`role_key` 是派生角色标签，
/// `tone` 决定左轨颜色（输入蓝 / 动作橙 / 输出绿 / 尺度金）。
#[derive(Clone, Copy)]
pub(super) struct ConceptRole {
  pub key: &'static str,
  pub role_key: &'static str,
  pub tone: &'static str,
}

/// 下标与 `MOD_CONCEPTS` 一一对应。
pub(super) const CONCEPT_ROLES: [ConceptRole; 6] = [
  ConceptRole {
    key: "mod",
    role_key: "knowledge.mdt-role-action",
    tone: "action",
  },
  ConceptRole {
    key: "carrier",
    role_key: "knowledge.mdt-role-input",
    tone: "input",
  },
  ConceptRole {
    key: "baseband",
    role_key: "knowledge.mdt-role-input",
    tone: "input",
  },
  ConceptRole {
    key: "envelope",
    role_key: "knowledge.mdt-role-output",
    tone: "output",
  },
  ConceptRole {
    key: "sideband",
    role_key: "knowledge.mdt-role-output",
    tone: "output",
  },
  ConceptRole {
    key: "depth",
    role_key: "knowledge.mdt-role-scale",
    tone: "scale",
  },
];

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum WaveKind {
  Am,
  Fm,
  Pm,
}

/// 监看与方式行共用同一份参数分组和波形。
pub(super) struct ParamDef {
  pub id: &'static str,
  pub name_key: &'static str,
  pub en: &'static str,
  pub tone: &'static str,
  pub note_key: &'static str,
  pub wave: WaveKind,
  pub schemes: &'static [Scheme],
}

pub(super) static PARAMS: [ParamDef; 3] = [
  ParamDef {
    id: "amplitude",
    name_key: "knowledge.mdt-param-amplitude-name",
    en: "AMPLITUDE",
    tone: "blue",
    note_key: "knowledge.mdt-param-amplitude-note",
    wave: WaveKind::Am,
    schemes: &[Scheme::Am, Scheme::DsbSsb],
  },
  ParamDef {
    id: "frequency",
    name_key: "knowledge.mdt-param-frequency-name",
    en: "FREQUENCY",
    tone: "accent",
    note_key: "knowledge.mdt-param-frequency-note",
    wave: WaveKind::Fm,
    schemes: &[Scheme::Fm],
  },
  ParamDef {
    id: "phase",
    name_key: "knowledge.mdt-param-phase-name",
    en: "PHASE",
    tone: "violet",
    note_key: "knowledge.mdt-param-phase-note",
    wave: WaveKind::Pm,
    schemes: &[Scheme::Pm],
  },
];

#[derive(Clone, Copy)]
pub(super) enum SpectrumKind {
  Am,
  Dsb,
  Ssb,
  Fm,
  Nbfm,
}

/// 每条带宽的频谱示意种类，与 `MOD_BANDWIDTH` 一一对应。
pub(super) const BW_SPEC_KINDS: [SpectrumKind; MOD_BANDWIDTH.len()] = [
  SpectrumKind::Am,
  SpectrumKind::Ssb,
  SpectrumKind::Fm,
  SpectrumKind::Nbfm,
];

#[derive(Clone, Copy)]
pub(super) enum FmKind {
  Capture,
  Threshold,
  Improve,
  Emphasis,
}

/// 图形和图注成对随 `FM_EFFECTS` 排列。
pub(super) const FM_FIGURES: [(FmKind, &str); FM_EFFECTS.len()] = [
  (FmKind::Capture, "knowledge.mdt-fm-note-capture"),
  (FmKind::Threshold, "knowledge.mdt-fm-note-threshold"),
  (FmKind::Improve, "knowledge.mdt-fm-note-improve"),
  (FmKind::Emphasis, "knowledge.mdt-fm-note-pre"),
];

#[derive(Clone, Copy)]
pub(super) enum DemodKind {
  Envelope,
  Product,
  Discriminator,
  Coherent,
}

/// 每条检波方式的动作图标种类，与 `DEMOD_METHODS` 一一对应。
pub(super) const DEMOD_GLYPHS: [DemodKind; DEMOD_METHODS.len()] = [
  DemodKind::Envelope,
  DemodKind::Product,
  DemodKind::Discriminator,
  DemodKind::Coherent,
];

/// 四条要点的派生标签（呈现分组，不新增数据字段，也不是筛选）。
/// 「取舍」直接复用词典里等义的词条，避免中文释义重复。
pub(super) const TIP_TAG_KEYS: [&str; 4] = [
  "knowledge.lora-tradeoff",
  "contest.power",
  "knowledge.mdt-tip-tag-index",
  "knowledge.mdt-tip-tag-read",
];

/// 带数量的词条种类。`tp` 的 key 保持字面量，`check-i18n` 靠它核对复数变体。
#[derive(Clone, Copy)]
pub(super) enum CountKind {
  Concept,
  Scheme,
  Bandwidth,
  Effect,
  Demod,
  Formula,
  Item,
  Tip,
  DemodMeta,
  NotesMeta,
}

/// 按当前语言选复数词形并填入唯一的 `{}`。
pub(super) fn count_text(kind: CountKind, count: usize) -> String {
  let n = count.to_string();
  match kind {
    CountKind::Concept => tp("knowledge.mdm-concept-count", count, &[&n]),
    CountKind::Scheme => tp("knowledge.mdt-scheme-count", count, &[&n]),
    CountKind::Bandwidth => tp("knowledge.mdt-bandwidth-count", count, &[&n]),
    CountKind::Effect => tp("knowledge.mdt-effect-count", count, &[&n]),
    CountKind::Demod => tp("knowledge.mdt-demod-count", count, &[&n]),
    CountKind::Formula => tp("knowledge.mdt-bw-formula-count", count, &[&n]),
    CountKind::Item => tp("exam.formula-item-count", count, &[&n]),
    CountKind::Tip => tp("knowledge.lc-tip-count", count, &[&n]),
    CountKind::DemodMeta => tp("knowledge.mdt-demod-meta", count, &[&n]),
    CountKind::NotesMeta => tp("knowledge.lc-notes-meta", count, &[&n]),
  }
}

/// 页头读数：`6 概念 · 4 方式 · 4 带宽 · 4 效应 · 4 检波 · 4 要点`（与设计板同序）。
pub(super) fn summary_text() -> String {
  pair(
    &pair(
      &pair(
        &pair(
          &pair(
            &count_text(CountKind::Concept, MOD_CONCEPTS.len()),
            &count_text(CountKind::Scheme, MOD_SCHEMES.len()),
          ),
          &count_text(CountKind::Bandwidth, MOD_BANDWIDTH.len()),
        ),
        &count_text(CountKind::Effect, FM_EFFECTS.len()),
      ),
      &count_text(CountKind::Demod, DEMOD_METHODS.len()),
    ),
    &count_text(CountKind::Tip, MOD_TIPS.len()),
  )
}

/// 调制链面板头口径：`6 概念 · 2 输入 → 1 调制 → 2 输出 + 1 尺度`。
pub(super) fn chain_meta_text() -> String {
  pair(
    &count_text(CountKind::Concept, MOD_CONCEPTS.len()),
    &t("knowledge.mdt-chain-meta-tail"),
  )
}

/// 调制方式面板头口径：`4 方式 · 按被改变的载波参数分 3 组`。
pub(super) fn schemes_meta_text() -> String {
  let groups = PARAMS.len().to_string();
  pair(
    &count_text(CountKind::Scheme, MOD_SCHEMES.len()),
    &tf("knowledge.mdt-schemes-meta-tail", &[&groups]),
  )
}

/// 带宽面板头口径：`4 条公式 · 频谱布局示意 · 非同一频率轴`。
pub(super) fn bandwidth_meta_text() -> String {
  pair(
    &count_text(CountKind::Formula, MOD_BANDWIDTH.len()),
    &t("knowledge.mdt-bw-meta-tail"),
  )
}

/// FM 效应面板头口径：`4 条 · 捕获 / 门限 / 信噪比 / 预加重`。
pub(super) fn fm_meta_text() -> String {
  pair(
    &count_text(CountKind::Item, FM_EFFECTS.len()),
    &t("knowledge.mdt-fm-meta-tail"),
  )
}

/// 检波面板头口径：`4 方式 · AM / DSB·SSB / FM / PSK·QAM`。
pub(super) fn demod_meta_text() -> String {
  count_text(CountKind::DemodMeta, DEMOD_METHODS.len())
}

/// 要点面板头口径：`4 条 · 原文顺序`。
pub(super) fn tips_meta_text() -> String {
  count_text(CountKind::NotesMeta, MOD_TIPS.len())
}

/// 要点脚注：标签名从 `TIP_TAG_KEYS` 取译文，不另抄一份中文。
pub(super) fn tips_foot_text() -> String {
  let tags = TIP_TAG_KEYS.map(t);
  tf(
    "knowledge.mdt-tips-foot",
    &tags.each_ref().map(String::as_str),
  )
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn counts_match_the_core_tables() {
    assert_eq!(
      summary_text(),
      "6 概念 · 4 方式 · 4 带宽 · 4 效应 · 4 检波 · 4 要点"
    );
    assert_eq!(
      chain_meta_text(),
      "6 概念 · 2 输入 → 1 调制 → 2 输出 + 1 尺度"
    );
    assert_eq!(schemes_meta_text(), "4 方式 · 按被改变的载波参数分 3 组");
    assert_eq!(
      bandwidth_meta_text(),
      "4 条公式 · 频谱布局示意 · 非同一频率轴"
    );
    assert_eq!(fm_meta_text(), "4 条 · 捕获 / 门限 / 信噪比 / 预加重");
    assert_eq!(demod_meta_text(), "4 方式 · AM / DSB·SSB / FM / PSK·QAM");
    assert_eq!(tips_meta_text(), "4 条 · 原文顺序");
  }

  #[test]
  fn concept_roles_keep_core_order_and_terms() {
    assert_eq!(MOD_CONCEPTS.len(), CONCEPT_ROLES.len());
    assert_eq!(MOD_CONCEPTS[CONCEPT_MOD].0, "调制 Modulation");
    assert_eq!(MOD_CONCEPTS[CONCEPT_CARRIER].0, "载波 Carrier");
    assert_eq!(MOD_CONCEPTS[CONCEPT_BASEBAND].0, "基带 Baseband");
    assert_eq!(MOD_CONCEPTS[CONCEPT_ENVELOPE].0, "包络 Envelope");
    assert_eq!(MOD_CONCEPTS[CONCEPT_SIDEBAND].0, "边带 Sideband");
    assert_eq!(MOD_CONCEPTS[CONCEPT_DEPTH].0, "调制指数 m / β");
    assert_eq!(CONCEPT_ROLES[CONCEPT_MOD].tone, "action");
    assert_eq!(CONCEPT_ROLES[CONCEPT_CARRIER].tone, "input");
    assert_eq!(CONCEPT_ROLES[CONCEPT_BASEBAND].tone, "input");
    assert_eq!(CONCEPT_ROLES[CONCEPT_ENVELOPE].tone, "output");
    assert_eq!(CONCEPT_ROLES[CONCEPT_SIDEBAND].tone, "output");
    assert_eq!(CONCEPT_ROLES[CONCEPT_DEPTH].tone, "scale");
  }

  #[test]
  fn scheme_groups_follow_the_changed_carrier_parameter() {
    assert!(
      PARAMS
        .iter()
        .flat_map(|p| p.schemes)
        .map(|&s| s as usize)
        .eq(0..MOD_SCHEMES.len())
    );
    assert_eq!(PARAMS[0].schemes, &[Scheme::Am, Scheme::DsbSsb]);
    assert_eq!(PARAMS[1].schemes, &[Scheme::Fm]);
    assert_eq!(PARAMS[2].schemes, &[Scheme::Pm]);
    assert_eq!(
      PARAMS.each_ref().map(|p| p.wave),
      [WaveKind::Am, WaveKind::Fm, WaveKind::Pm]
    );
    // 分组依据：AM / DSB·SSB 文字讲幅度与功率；FM 频率随音频；PM 相位随音频。
    assert!(MOD_SCHEMES[0].0.contains("AM"));
    assert!(MOD_SCHEMES[1].2.contains("功率"));
    assert!(MOD_SCHEMES[2].2.contains("频率"));
    assert!(MOD_SCHEMES[3].2.contains("相位"));
  }

  #[test]
  fn glyph_tables_stay_aligned_with_the_core_rows() {
    assert_eq!(
      BW_SPEC_KINDS.map(SpectrumKind::as_str),
      ["am", "ssb", "fm", "nbfm"]
    );
    assert_eq!(
      DEMOD_GLYPHS.map(DemodKind::as_str),
      ["envelope", "product", "discriminator", "coherent"]
    );
    assert_eq!(TIP_TAG_KEYS.len(), MOD_TIPS.len());
    assert!(MOD_BANDWIDTH[0].0.contains("AM"));
    assert!(MOD_BANDWIDTH[1].0.contains("SSB"));
    assert!(MOD_BANDWIDTH[2].0.contains("Carson"));
    assert!(MOD_BANDWIDTH[3].0.contains("窄带"));
    assert!(DEMOD_METHODS[0].1 == "AM");
    assert!(DEMOD_METHODS[1].1.contains("DSB"));
    assert!(DEMOD_METHODS[2].1 == "FM");
    assert!(DEMOD_METHODS[3].1.contains("PSK"));
  }
}
