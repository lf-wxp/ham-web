//! 天线分析仪与史密斯圆图：阻抗测量、驻波比与谐振判断。

/// 常用测量工具。
pub const ANALYZER_TOOLS: &[(&str, &str, &str)] = &[
  (
    "NanoVNA",
    "矢量网络分析仪",
    "低成本便携 VNA，测 S11、驻波比、阻抗、史密斯圆图，DIY 时代标配。",
  ),
  (
    "天分仪（Antenna Analyzer）",
    "驻波比/阻抗分析",
    "手持专用仪表，扫描天线驻波比与谐振频率，操作简单。",
  ),
  (
    "驻波表 SWR Meter",
    "驻波比测量",
    "串接馈线测量正反向功率，实时监视匹配状态。",
  ),
];

/// 史密斯圆图概念。
pub const SMITH_CONCEPTS: &[(&str, &str)] = &[
  (
    "史密斯圆图",
    "把复数阻抗（电阻 + 电抗）映射到一个圆内，直观显示阻抗与匹配状态。",
  ),
  (
    "圆心",
    "对应系统特性阻抗（通常 50Ω），圆心处驻波比 = 1:1，完全匹配。",
  ),
  (
    "等驻波圆",
    "同一圆上的点驻波比相同，离圆心越远驻波比越大、匹配越差。",
  ),
  (
    "感性与容性",
    "圆图上半部分为感性（+jX），下半部分为容性（-jX）。",
  ),
];

/// 测量应用。
pub const ANALYZER_USES: &[(&str, &str)] = &[
  ("找谐振点", "扫描频率，驻波比最低处即为天线谐振频率。"),
  ("看带宽", "驻波比 ≤ 2:1 的频率范围，即天线可用带宽。"),
  (
    "判阻抗性质",
    "谐振点偏感性/容性，决定需加电容还是电感补偿。",
  ),
  ("验证馈线", "配合已知负载检查馈线损耗与电气长度。"),
];

/// 使用要点。
pub const ANALYZER_TIPS: &[&str] = &[
  "测量前先校准（开路 / 短路 / 50Ω 负载），尤其 NanoVNA 需做 SOL 校准。",
  "测量天线时应远离金属物与人体，避免影响谐振频率读数。",
  "谐振频率偏高可加长振子，偏低则剪短，边调边扫频。",
  "VNA 输出功率极低，测量时附近强信号可能干扰，选择合适带宽。",
];

/// 一台测量工具的呈现元数据（与 [`ANALYZER_TOOLS`] 源顺序一一对应）。
///
/// `key` 供页面选仪器小图；`en` 是等宽英文微标签（型号 / 类别，不译）；`abbr` / `short`
/// 只把原文里的简称压成读数带与选型条的短名；`read` / `use_hint` 只摘原文里写出的读数与
/// 用途，不补型号、价格、精度或新的测量能力。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AnalyzerToolMeta {
  pub key: &'static str,
  pub tone: &'static str,
  pub en: &'static str,
  pub abbr: &'static str,
  pub short: &'static str,
  pub read: &'static str,
  pub use_hint: &'static str,
}

/// 3 类测量工具的呈现元数据。
pub const ANALYZER_TOOL_META: [AnalyzerToolMeta; 3] = [
  AnalyzerToolMeta {
    key: "nanovna",
    tone: "blue",
    en: "VNA",
    abbr: "VNA",
    short: "NanoVNA",
    read: "S11 / 驻波比 / 阻抗 / 史密斯圆图",
    use_hint: "看阻抗与圆图",
  },
  AnalyzerToolMeta {
    key: "analyzer",
    tone: "accent",
    en: "ANALYZER",
    abbr: "天分仪",
    short: "天分仪",
    read: "驻波比 / 谐振频率",
    use_hint: "只扫驻波与谐振",
  },
  AnalyzerToolMeta {
    key: "swr",
    tone: "gold",
    en: "SWR METER",
    abbr: "驻波表",
    short: "驻波表",
    read: "正反向功率 / 匹配状态",
    use_hint: "在线监视匹配",
  },
];

/// 一条史密斯圆图概念的呈现元数据（与 [`SMITH_CONCEPTS`] 源顺序一一对应）。
///
/// `word` 是读数带与图例里的短词，`short` 是概念行的等宽读法键；只复述原文，
/// 不新增阻抗点、驻波数值或读数示例。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AnalyzerConceptMeta {
  pub key: &'static str,
  pub tone: &'static str,
  pub word: &'static str,
  pub short: &'static str,
}

/// 4 条圆图概念的呈现元数据。
pub const ANALYZER_CONCEPT_META: [AnalyzerConceptMeta; 4] = [
  AnalyzerConceptMeta {
    key: "chart",
    tone: "blue",
    word: "圆图",
    short: "整张 Γ 平面",
  },
  AnalyzerConceptMeta {
    key: "center",
    tone: "accent",
    word: "圆心",
    short: "50Ω · 1:1",
  },
  AnalyzerConceptMeta {
    key: "swr-ring",
    tone: "gold",
    word: "等驻波圆",
    short: "同一圆 · 同一 SWR",
  },
  AnalyzerConceptMeta {
    key: "reactance",
    tone: "green",
    word: "感性与容性",
    short: "上 +jX / 下 -jX",
  },
];

/// 一条测量应用的呈现元数据（与 [`ANALYZER_USES`] 源顺序一一对应）。
///
/// `word` 是读数带短词，`read` 只把原文的动作链压成一行，不补扫频参数、
/// 补偿元件值或馈线型号。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AnalyzerUseMeta {
  pub key: &'static str,
  pub tone: &'static str,
  pub word: &'static str,
  pub read: &'static str,
}

/// 4 条测量应用的呈现元数据。
pub const ANALYZER_USE_META: [AnalyzerUseMeta; 4] = [
  AnalyzerUseMeta {
    key: "resonance",
    tone: "blue",
    word: "谐振",
    read: "扫描 → 最低点",
  },
  AnalyzerUseMeta {
    key: "bandwidth",
    tone: "green",
    word: "带宽",
    read: "SWR ≤ 2:1 的范围",
  },
  AnalyzerUseMeta {
    key: "reactance",
    tone: "accent",
    word: "阻抗性质",
    read: "偏感 / 偏容 → 补偿",
  },
  AnalyzerUseMeta {
    key: "feedline",
    tone: "gold",
    word: "馈线",
    read: "已知负载 → 损耗 / 电气长度",
  },
];

/// 一条使用要点的呈现元数据（与 [`ANALYZER_TIPS`] 源顺序一一对应）。
///
/// `name` / `tag` 只把原文里的场景压成短标签，做法与数值仍在整句里。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AnalyzerTipMeta {
  pub key: &'static str,
  pub tone: &'static str,
  pub name: &'static str,
  pub tag: &'static str,
}

/// 4 条使用要点的呈现元数据。
pub const ANALYZER_TIP_META: [AnalyzerTipMeta; 4] = [
  AnalyzerTipMeta {
    key: "cal",
    tone: "blue",
    name: "先校准",
    tag: "SOL",
  },
  AnalyzerTipMeta {
    key: "env",
    tone: "green",
    name: "远离金属",
    tag: "位置",
  },
  AnalyzerTipMeta {
    key: "trim",
    tone: "accent",
    name: "边调边扫",
    tag: "修剪",
  },
  AnalyzerTipMeta {
    key: "noise",
    tone: "gold",
    name: "选带宽",
    tag: "干扰",
  },
];

/// 本页正文段数：3 行 × 3 字段 + 4 概念 × 2 + 4 应用 × 2 + 4 条要点 = 29。
#[must_use]
pub fn analyzer_segment_count() -> usize {
  ANALYZER_TOOLS.len() * 3
    + SMITH_CONCEPTS.len() * 2
    + ANALYZER_USES.len() * 2
    + ANALYZER_TIPS.len()
}

#[cfg(test)]
mod tests {
  use std::collections::BTreeSet;

  use super::*;

  #[test]
  fn analyzer_data_populated() {
    assert!(ANALYZER_TOOLS.len() >= 3);
    assert!(SMITH_CONCEPTS.len() >= 4);
    assert!(ANALYZER_USES.len() >= 4);
    assert!(!ANALYZER_TIPS.is_empty());
  }

  #[test]
  fn counts_derive_from_the_four_tables() {
    assert_eq!(ANALYZER_TOOLS.len(), 3);
    assert_eq!(SMITH_CONCEPTS.len(), 4);
    assert_eq!(ANALYZER_USES.len(), 4);
    assert_eq!(ANALYZER_TIPS.len(), 4);
    assert_eq!(analyzer_segment_count(), 29);
  }

  #[test]
  fn meta_tables_match_the_source_rows() {
    assert_eq!(ANALYZER_TOOL_META.len(), ANALYZER_TOOLS.len());
    assert_eq!(ANALYZER_CONCEPT_META.len(), SMITH_CONCEPTS.len());
    assert_eq!(ANALYZER_USE_META.len(), ANALYZER_USES.len());
    assert_eq!(ANALYZER_TIP_META.len(), ANALYZER_TIPS.len());
    let unique = |keys: Vec<&'static str>| {
      let mut seen = BTreeSet::new();
      for key in keys {
        assert!(seen.insert(key), "重复键：{key}");
      }
    };
    unique(ANALYZER_TOOL_META.iter().map(|m| m.key).collect());
    unique(ANALYZER_CONCEPT_META.iter().map(|m| m.key).collect());
    unique(ANALYZER_USE_META.iter().map(|m| m.key).collect());
    unique(ANALYZER_TIP_META.iter().map(|m| m.key).collect());
  }

  #[test]
  fn tool_meta_comes_from_the_source_rows() {
    for (index, meta) in ANALYZER_TOOL_META.iter().enumerate() {
      let (name, _, text) = ANALYZER_TOOLS[index];
      assert!(
        name.contains(meta.abbr) || text.contains(meta.abbr),
        "工具 {} 的短名 {meta:?} 应来自名称或说明",
        index + 1
      );
      for piece in meta.read.split(" / ").map(str::trim) {
        assert!(
          text.contains(piece),
          "工具 {} 的读数摘词「{piece}」应能在说明里找到",
          index + 1
        );
      }
      assert!(!meta.use_hint.is_empty());
      assert!(!meta.en.is_empty());
      assert!(!meta.short.is_empty());
    }
  }

  #[test]
  fn concept_and_use_words_come_from_the_source_rows() {
    for (index, meta) in ANALYZER_CONCEPT_META.iter().enumerate() {
      let (term, text) = SMITH_CONCEPTS[index];
      assert!(
        term.contains(meta.word) || text.contains(meta.word),
        "概念 {} 的短词「{}」应来自术语或说明",
        index + 1,
        meta.word
      );
      assert!(!meta.short.is_empty());
    }
    for (index, meta) in ANALYZER_USE_META.iter().enumerate() {
      let (name, text) = ANALYZER_USES[index];
      assert!(
        name.contains(meta.word) || text.contains(meta.word),
        "应用 {} 的短词「{}」应来自名称或说明",
        index + 1,
        meta.word
      );
      assert!(!meta.read.is_empty());
    }
    for meta in ANALYZER_TIP_META {
      assert!(!meta.name.is_empty());
      assert!(!meta.tag.is_empty());
    }
  }

  #[test]
  fn tones_follow_the_design_order() {
    assert_eq!(
      ANALYZER_TOOL_META.map(|meta| meta.tone),
      ["blue", "accent", "gold"]
    );
    assert_eq!(
      ANALYZER_CONCEPT_META.map(|meta| meta.tone),
      ["blue", "accent", "gold", "green"]
    );
    assert_eq!(
      ANALYZER_USE_META.map(|meta| meta.tone),
      ["blue", "green", "accent", "gold"]
    );
    assert_eq!(
      ANALYZER_TIP_META.map(|meta| meta.tone),
      ["blue", "green", "accent", "gold"]
    );
  }
}
