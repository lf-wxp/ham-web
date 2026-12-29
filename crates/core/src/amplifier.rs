//! 功率放大器（PA）与线性度：增益、IMD 与使用要点。

/// 核心概念。
pub const PA_CONCEPTS: &[(&str, &str)] = &[
  (
    "功率放大器",
    "PA，把低功率射频信号放大到发射所需功率的末级放大器。",
  ),
  ("增益 Gain", "输出与输入功率之比（dB），表示放大能力。"),
  (
    "1dB 压缩点",
    "增益比线性值下降 1dB 时的输出功率，标志线性工作上限。",
  ),
  (
    "互调失真 IMD",
    "多信号输入产生的交调产物，衡量线性度，IMD3 越小越好。",
  ),
  (
    "工作类别",
    "A 类线性最好效率最低，AB 类折中，C 类高效但仅限 FM / CW。",
  ),
];

/// 放大器工作类别与典型效率。
///
/// 共同规律：**导通角越小，效率越高、失真越大**。因此线性度要求高的 SSB /
/// 数字模式只能用 A / AB 类，而 CW / FM 可以用 C 类及开关类（D/E/F）。
pub const PA_CLASSES: &[(&str, &str, &str)] = &[
  (
    "A 类",
    "25%–50%",
    "整个周期导通，线性最好、失真最小；阻性负载与 RC 耦合理论上限约 25%，变压器（电感）耦合可达 50%。发热大，只适合小功率与线性级。",
  ),
  (
    "B 类",
    "约 78.5%",
    "导通半个周期，理论效率上限 π/4 ≈ 78.5%；存在交越失真，推挽使用。",
  ),
  (
    "AB 类",
    "50%–78.5%",
    "导通角介于 A 与 B 之间，线性与效率折中，是 SSB 线性功放的主流。",
  ),
  (
    "C 类",
    "> 80%",
    "导通角小于半周，效率最高但失真大，只能用于 FM / CW 等恒包络信号。",
  ),
  (
    "D / E / F 类",
    "> 90%",
    "开关类（器件工作在饱和/截止），靠谐振网络整形输出；用于高效率发射机与开关电源。",
  ),
];

/// 使用要点。
pub const PA_TIPS: &[&str] = &[
  "SSB / 数字模式要求功放线性好，避免频谱扩展干扰邻道。",
  "驻波过高会损坏功放，须配驻波保护或先调好天线。",
  "推动功率不可过大，防止过驱动导致失真与烧毁。",
  "功放散热与电源供电要充足，长时间大功率工作需留余量。",
];

/// 一条核心概念卡的呈现元数据（与 [`PA_CONCEPTS`] 源顺序一一对应）。
///
/// `group` 是所属分组（`chain` / `linear`）；`key` 是卡底摘词，`fig` 是关系图键
/// （`chain` / `gain` / `comp` / `imd` / `class`）；`wide` 标记占满两列的宽卡（C5）。
/// 这些都是呈现派生，不改写原文，也不引入 [`PA_CLASSES`] 的效率数值。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PaConceptMeta {
  pub no: &'static str,
  pub en: &'static str,
  pub tone: &'static str,
  pub group: &'static str,
  pub key: &'static str,
  pub fig: &'static str,
  pub wide: bool,
}

/// 5 条概念的编号、英文微标、色相、分组、摘词与关系图（顺序同 [`PA_CONCEPTS`]）。
pub const PA_CONCEPT_META: [PaConceptMeta; 5] = [
  PaConceptMeta {
    no: "C1",
    en: "POWER AMPLIFIER",
    tone: "accent",
    group: "chain",
    key: "末级 · 发射功率",
    fig: "chain",
    wide: false,
  },
  PaConceptMeta {
    no: "C2",
    en: "GAIN",
    tone: "blue",
    group: "chain",
    key: "输出 ÷ 输入 · dB",
    fig: "gain",
    wide: false,
  },
  PaConceptMeta {
    no: "C3",
    en: "1 dB COMPRESSION",
    tone: "gold",
    group: "linear",
    key: "线性工作的上限",
    fig: "comp",
    wide: false,
  },
  PaConceptMeta {
    no: "C4",
    en: "INTERMODULATION",
    tone: "violet",
    group: "linear",
    key: "IMD3 越小越好",
    fig: "imd",
    wide: false,
  },
  PaConceptMeta {
    no: "C5",
    en: "OPERATING CLASS",
    tone: "green",
    group: "linear",
    key: "线性 ↔ 效率 的取舍",
    fig: "class",
    wide: true,
  },
];

/// 概念分组（只按原文语义归组，组内顺序照 [`PA_CONCEPTS`]）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PaGroupMeta {
  pub key: &'static str,
  pub letter: &'static str,
  pub name: &'static str,
  pub en: &'static str,
  pub tone: &'static str,
  pub hint: &'static str,
}

/// A 放大链 / B 线性度与类别两组（顺序即页面展示顺序）。
pub const PA_GROUPS: [PaGroupMeta; 2] = [
  PaGroupMeta {
    key: "chain",
    letter: "A",
    name: "放大链",
    en: "AMPLIFY",
    tone: "accent",
    hint: "末级 · 增益",
  },
  PaGroupMeta {
    key: "linear",
    letter: "B",
    name: "线性度与类别",
    en: "LINEARITY & CLASS",
    tone: "gold",
    hint: "压缩 · 交调 · 类别",
  },
];

/// 一张使用要点边界卡的呈现元数据（与 [`PA_TIPS`] 源顺序一一对应）。
///
/// `guard` 是边界名，`rail` 是四道边界条上的短名，`short` 是卡头短名，`key` 是
/// 关键行，`chips` 是摘词；它们都从原句截词，完整意思仍以每条要点原句为准。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PaTipMeta {
  pub no: &'static str,
  pub tone: &'static str,
  pub guard: &'static str,
  pub rail: &'static str,
  pub short: &'static str,
  pub key: &'static str,
  pub chips: &'static [&'static str],
}

/// 4 张边界卡的编号、色相、边界名、边界条短名、短名、关键行与摘词（顺序同 [`PA_TIPS`]）。
pub const PA_TIP_META: [PaTipMeta; 4] = [
  PaTipMeta {
    no: "01",
    tone: "blue",
    guard: "信号边界",
    rail: "信号 · 线性",
    short: "模式",
    key: "线性不好 → 邻道干扰",
    chips: &["SSB / 数字模式", "频谱扩展", "邻道"],
  },
  PaTipMeta {
    no: "02",
    tone: "green",
    guard: "天线边界",
    rail: "天线 · 匹配",
    short: "驻波",
    key: "先调天线，再上功率",
    chips: &["驻波", "驻波保护", "天线"],
  },
  PaTipMeta {
    no: "03",
    tone: "gold",
    guard: "驱动边界",
    rail: "驱动 · 不过量",
    short: "推动",
    key: "推动过大 → 失真与烧毁",
    chips: &["推动功率", "过驱动", "失真", "烧毁"],
  },
  PaTipMeta {
    no: "04",
    tone: "accent",
    guard: "热与电边界",
    rail: "热与电 · 余量",
    short: "散热",
    key: "散热与电源都要留余量",
    chips: &["散热", "电源", "长时间", "余量"],
  },
];

/// 末级功放链路一站（呈现派生）：只表达位置，不标频率、增益、瓦数或阻抗。
///
/// `kind` 是站形符号键（`input` / `pa` / `antenna`）；`concept` 指向 [`PA_CONCEPT_META`]
/// 的编号（只有末级 PA 挂 C1，增益是末级的属性，不画成独立一站）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PaChainNode {
  pub kind: &'static str,
  pub label: &'static str,
  pub sub: &'static str,
  pub concept: Option<&'static str>,
  pub tone: &'static str,
}

/// 三站链路：低功率 RF 输入 → 末级 PA → 天线（负载）。
pub const PA_CHAIN_NODES: [PaChainNode; 3] = [
  PaChainNode {
    kind: "input",
    label: "低功率",
    sub: "RF 输入",
    concept: None,
    tone: "",
  },
  PaChainNode {
    kind: "pa",
    label: "末级 PA",
    sub: "",
    concept: Some("C1"),
    tone: "accent",
  },
  PaChainNode {
    kind: "antenna",
    label: "天线",
    sub: "负载",
    concept: None,
    tone: "green",
  },
];

/// 类别尺一档：条形长度只是序数，不是效率百分比。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PaClassLever {
  pub name: &'static str,
  /// 线性条形长度（0–100，序数）。
  pub lin: u8,
  /// 效率条形长度（0–100，序数）。
  pub eff: u8,
  pub tag: &'static str,
}

/// A / AB / C 三档取舍（只复述 C5 原句：线性递减、效率递增，C 类仅限 FM / CW）。
pub const PA_CLASS_LEVERS: [PaClassLever; 3] = [
  PaClassLever {
    name: "A",
    lin: 100,
    eff: 30,
    tag: "线性最好",
  },
  PaClassLever {
    name: "AB",
    lin: 68,
    eff: 56,
    tag: "折中",
  },
  PaClassLever {
    name: "C",
    lin: 34,
    eff: 92,
    tag: "仅限 FM / CW",
  },
];

/// 本页原文段数：5 条概念 × 2 字段 + 4 条要点 = 14。
#[must_use]
pub fn pa_segment_count() -> usize {
  PA_CONCEPTS.len() * 2 + PA_TIPS.len()
}

/// 一组内的概念下标（按 [`PA_CONCEPTS`] 源顺序）。
#[must_use]
pub fn pa_group_indices(key: &str) -> Vec<usize> {
  PA_CONCEPT_META
    .iter()
    .enumerate()
    .filter(|(_, meta)| meta.group == key)
    .map(|(index, _)| index)
    .collect()
}

/// 一组的概念数。
#[must_use]
pub fn pa_group_count(key: &str) -> usize {
  pa_group_indices(key).len()
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn amplifier_data_populated() {
    assert!(PA_CONCEPTS.len() >= 4);
    assert!(!PA_TIPS.is_empty());
  }

  #[test]
  fn meta_lengths_and_numbers_match_the_source_tables() {
    assert_eq!(PA_CONCEPT_META.len(), PA_CONCEPTS.len());
    assert_eq!(PA_TIP_META.len(), PA_TIPS.len());
    assert_eq!(
      PA_CONCEPT_META.map(|meta| meta.no),
      ["C1", "C2", "C3", "C4", "C5"]
    );
    assert_eq!(PA_TIP_META.map(|meta| meta.no), ["01", "02", "03", "04"]);
    // 顺序锁定：页面按下标一一对应，改顺序必须同时改元数据与视图。
    assert_eq!(
      PA_CONCEPT_META.map(|meta| meta.en),
      [
        "POWER AMPLIFIER",
        "GAIN",
        "1 dB COMPRESSION",
        "INTERMODULATION",
        "OPERATING CLASS"
      ]
    );
    assert_eq!(
      PA_CONCEPT_META.map(|meta| meta.tone),
      ["accent", "blue", "gold", "violet", "green"]
    );
    assert_eq!(
      PA_CONCEPT_META.map(|meta| meta.group),
      ["chain", "chain", "linear", "linear", "linear"]
    );
    assert_eq!(
      PA_CONCEPT_META.map(|meta| meta.fig),
      ["chain", "gain", "comp", "imd", "class"]
    );
    assert_eq!(
      PA_CONCEPT_META.map(|meta| meta.wide),
      [false, false, false, false, true]
    );
    assert_eq!(
      PA_TIP_META.map(|meta| meta.tone),
      ["blue", "green", "gold", "accent"]
    );
    assert_eq!(
      PA_TIP_META.map(|meta| meta.short),
      ["模式", "驻波", "推动", "散热"]
    );
    assert_eq!(PA_GROUPS.map(|group| group.key), ["chain", "linear"]);
    assert_eq!(PA_GROUPS.map(|group| group.letter), ["A", "B"]);
  }

  #[test]
  fn every_meta_text_is_populated() {
    for meta in PA_CONCEPT_META {
      assert!(!meta.no.is_empty() && !meta.en.is_empty());
      assert!(!meta.key.is_empty() && !meta.fig.is_empty());
    }
    for group in PA_GROUPS {
      assert!(!group.letter.is_empty() && !group.name.is_empty());
      assert!(!group.en.is_empty() && !group.hint.is_empty());
    }
    for (index, meta) in PA_TIP_META.iter().enumerate() {
      assert!(!meta.guard.is_empty() && !meta.rail.is_empty());
      assert!(!meta.short.is_empty() && !meta.key.is_empty());
      assert!(!meta.chips.is_empty(), "第 {index} 条要点没有摘词");
      for chip in meta.chips {
        assert!(!chip.is_empty(), "第 {index} 条要点有空摘词");
      }
      for (a, chip) in meta.chips.iter().enumerate() {
        assert!(
          meta.chips.iter().skip(a + 1).all(|other| other != chip),
          "第 {index} 条摘词重复：{chip}"
        );
      }
    }
    for node in PA_CHAIN_NODES {
      assert!(!node.kind.is_empty() && !node.label.is_empty());
    }
    for lever in PA_CLASS_LEVERS {
      assert!(!lever.name.is_empty() && !lever.tag.is_empty());
    }
  }

  #[test]
  fn groups_partition_the_concepts_in_source_order() {
    assert_eq!(pa_group_count("chain"), 2);
    assert_eq!(pa_group_count("linear"), 3);
    assert_eq!(pa_group_indices("chain"), vec![0, 1]);
    assert_eq!(pa_group_indices("linear"), vec![2, 3, 4]);
    let mut all: Vec<usize> = PA_GROUPS
      .iter()
      .flat_map(|group| pa_group_indices(group.key))
      .collect();
    assert_eq!(all.len(), PA_CONCEPTS.len());
    all.sort_unstable();
    assert_eq!(all, (0..PA_CONCEPTS.len()).collect::<Vec<_>>());
    assert!(pa_group_indices("unknown").is_empty());
  }

  #[test]
  fn chain_marks_only_the_final_stage_with_c1() {
    assert_eq!(PA_CHAIN_NODES.len(), 3);
    let marked: Vec<&str> = PA_CHAIN_NODES
      .iter()
      .filter_map(|node| node.concept)
      .collect();
    assert_eq!(marked, ["C1"]);
    for node in PA_CHAIN_NODES {
      assert_eq!(node.label == "末级 PA", node.concept.is_some());
      if node.concept.is_none() {
        assert!(!node.sub.is_empty(), "站「{}」缺副名", node.label);
      }
    }
  }

  #[test]
  fn class_levers_only_express_a_direction() {
    assert_eq!(PA_CLASS_LEVERS.map(|lever| lever.name), ["A", "AB", "C"]);
    assert_eq!(
      PA_CLASS_LEVERS.map(|lever| lever.tag),
      ["线性最好", "折中", "仅限 FM / CW"]
    );
    // 线性递减、效率递增；条形长度是序数，不是百分比读数。
    assert!(PA_CLASS_LEVERS[0].lin > PA_CLASS_LEVERS[1].lin);
    assert!(PA_CLASS_LEVERS[1].lin > PA_CLASS_LEVERS[2].lin);
    assert!(PA_CLASS_LEVERS[0].eff < PA_CLASS_LEVERS[1].eff);
    assert!(PA_CLASS_LEVERS[1].eff < PA_CLASS_LEVERS[2].eff);
    for lever in PA_CLASS_LEVERS {
      assert!(lever.lin > 0 && lever.lin <= 100);
      assert!(lever.eff > 0 && lever.eff <= 100);
    }
  }

  #[test]
  fn amplifier_segments_are_fourteen_distinct_strings() {
    let mut all: Vec<&str> = Vec::new();
    for &(term, desc) in PA_CONCEPTS {
      all.extend([term, desc]);
    }
    all.extend(PA_TIPS.iter().copied());
    assert_eq!(all.len(), pa_segment_count());
    assert_eq!(pa_segment_count(), 14);
    let unique: std::collections::HashSet<&str> = all.iter().copied().collect();
    assert_eq!(unique.len(), all.len());
  }
}
