//! VNA 矢量网络分析仪：测量原理、校准与常见测量操作。

/// 核心概念。
pub const VNA_CONCEPTS: &[(&str, &str)] = &[
  (
    "VNA",
    "矢量网络分析仪，测量器件在扫频范围内的复散射参数（S 参数）与复阻抗。",
  ),
  ("S11", "输入反射系数，反映端口匹配程度（回波损耗）。"),
  ("S21", "正向传输系数，反映增益 / 插损。"),
  ("回波损耗", "RL = -20·lg|Γ|，越大匹配越好。"),
  (
    "校准",
    "SOLT（短路/开路/负载/直通）校准消除系统误差，是准确测量的前提。",
  ),
];

/// 测量流程（步骤）。
pub const VNA_STEPS: &[(&str, &str)] = &[
  (
    "校准",
    "开机预热后用校准件做 SOLT（或电子校准），每次改变频率范围 / 线缆后重新校准。",
  ),
  (
    "测天线",
    "接 S11 测回波损耗与史密斯圆图，找谐振点（SWR 最低）判断谐振频率与带宽。",
  ),
  ("测滤波器", "接 S21 看通带插损与带外抑制，S11 看带内回波。"),
  (
    "测馈线",
    "测开路 / 短路 S11 或 TDR 模式，定位断点与故障距离。",
  ),
  ("读数", "史密斯圆图看复阻抗，SWR 圆看驻波，相位看电长度。"),
];

/// 常见测量对象。
pub const VNA_USES: &[(&str, &str, &str)] = &[
  ("天线", "S11 / SWR / 圆图", "确认谐振频率与带宽，指导修剪"),
  ("滤波器", "S21 / S11", "验证通带与带外抑制"),
  ("馈线", "S11 / TDR", "定位断点、测损耗"),
  ("放大器", "S21 / S11", "增益与输入输出匹配"),
  ("巴伦", "S11 / 平衡度", "验证阻抗变换与平衡性能"),
];

/// 一条核心概念的呈现元数据（与 [`VNA_CONCEPTS`] 源顺序一一对应）。
///
/// `slot` 决定落点（`instrument` / `s11` / `s21` / `rl` 进 01 参数屏，`cal` 进 02 校准门）；
/// `en` 只作仪器微标签；`short` 只摘原文里出现的词，不补频率、插损或阻抗读数。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct VnaConceptMeta {
  pub slot: &'static str,
  pub tone: &'static str,
  pub en: &'static str,
  pub short: &'static str,
}

/// 5 条核心概念的呈现元数据。
pub const VNA_CONCEPT_META: [VnaConceptMeta; 5] = [
  VnaConceptMeta {
    slot: "instrument",
    tone: "accent",
    en: "VECTOR NETWORK ANALYZER",
    short: "扫频 · S 参数 · 复阻抗",
  },
  VnaConceptMeta {
    slot: "s11",
    tone: "blue",
    en: "INPUT REFLECTION",
    short: "端口匹配 · 回波损耗",
  },
  VnaConceptMeta {
    slot: "s21",
    tone: "green",
    en: "FORWARD TRANSMISSION",
    short: "增益 / 插损",
  },
  VnaConceptMeta {
    slot: "rl",
    tone: "violet",
    en: "RETURN LOSS",
    short: "越大匹配越好",
  },
  VnaConceptMeta {
    slot: "cal",
    tone: "gold",
    en: "CALIBRATION",
    short: "SOLT · 消除系统误差",
  },
];

/// 回波损耗整句里的公式段（整句仍是 `VNA_CONCEPTS` 的第 4 条，不另存一份）。
pub const VNA_RL_FORMULA: &str = "RL = -20·lg|Γ|";

/// 把回波损耗整句拆成「公式 + 紧随的标点」与后半句，供行内放大公式。
///
/// 译文以整句为 key，翻译后仍是同一句（英文 / 西语用分号加空格）；紧跟的空格跟公式一起
/// 留在粗体里，两段拼回去与整句逐字相同。不认识的开头原样作为公式段返回，不丢字。
#[must_use]
pub fn split_vna_return_loss(text: &str) -> (&str, &str) {
  let Some(rest) = text.strip_prefix(VNA_RL_FORMULA) else {
    return (text, "");
  };
  let cut = match rest.chars().next() {
    Some(punct @ ('，' | ',' | ';' | '；')) => {
      let mut end = VNA_RL_FORMULA.len() + punct.len_utf8();
      if text[end..].starts_with(' ') {
        end += 1;
      }
      end
    }
    _ => VNA_RL_FORMULA.len(),
  };
  (&text[..cut], &text[cut..])
}

/// 一条测量步骤的呈现元数据（与 [`VNA_STEPS`] 源顺序一一对应）。
///
/// `slot` 兼作流程小图的种类；`tag` 是卡顶通道标签、`short` 是读法键；`word`
/// 只把步骤名压成读数带里的短名（`测天线` → `天线`）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct VnaStepMeta {
  pub slot: &'static str,
  pub tone: &'static str,
  pub en: &'static str,
  pub tag: &'static str,
  pub short: &'static str,
  pub word: &'static str,
}

/// 5 步测量流程的呈现元数据。
pub const VNA_STEP_META: [VnaStepMeta; 5] = [
  VnaStepMeta {
    slot: "cal",
    tone: "gold",
    en: "CALIBRATE",
    tag: "预热 · SOLT · 复校",
    short: "预热 → SOLT → 变更后复校",
    word: "校准",
  },
  VnaStepMeta {
    slot: "antenna",
    tone: "blue",
    en: "ANTENNA",
    tag: "S11 · SWR · 圆图",
    short: "谐振点 = SWR 最低",
    word: "天线",
  },
  VnaStepMeta {
    slot: "filter",
    tone: "green",
    en: "FILTER",
    tag: "S21 · S11",
    short: "通带插损 / 带外抑制",
    word: "滤波器",
  },
  VnaStepMeta {
    slot: "feedline",
    tone: "blue",
    en: "FEEDLINE",
    tag: "S11 · TDR",
    short: "断点 / 故障距离",
    word: "馈线",
  },
  VnaStepMeta {
    slot: "read",
    tone: "violet",
    en: "READ OUT",
    tag: "圆图 · SWR · 相位",
    short: "复阻抗 / 驻波 / 电长度",
    word: "读数",
  },
];

/// 一行常见测量对象的呈现元数据（与 [`VNA_USES`] 源顺序一一对应）。
///
/// `key` 同时选对象字形与词条（`antenna` / `filter` / `feedline` / `amp` / `balun`）；
/// `tone` 只染对象字形与行色，通道 chip 的颜色由 [`vna_look_kind`] 分区。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct VnaUseMeta {
  pub key: &'static str,
  pub tone: &'static str,
  pub en: &'static str,
}

/// 5 行常见测量对象的呈现元数据。
pub const VNA_USE_META: [VnaUseMeta; 5] = [
  VnaUseMeta {
    key: "antenna",
    tone: "blue",
    en: "ANTENNA",
  },
  VnaUseMeta {
    key: "filter",
    tone: "green",
    en: "FILTER",
  },
  VnaUseMeta {
    key: "feedline",
    tone: "blue",
    en: "FEEDLINE",
  },
  VnaUseMeta {
    key: "amp",
    tone: "green",
    en: "AMPLIFIER",
  },
  VnaUseMeta {
    key: "balun",
    tone: "violet",
    en: "BALUN",
  },
];

/// 对象行「主要看」里一枚通道 chip 的分区：参数 / 读数 / 模式 / 指标。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum VnaLookKind {
  S11,
  S21,
  Read,
  Mode,
  Balance,
  Other,
}

impl VnaLookKind {
  /// 落到 `data-kind` 的分区名（颜色只分区，不改写 chip 文字）。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::S11 => "s11",
      Self::S21 => "s21",
      Self::Read => "read",
      Self::Mode => "mode",
      Self::Balance => "balance",
      Self::Other => "other",
    }
  }
}

/// 把一行的「主要看」按 ` / ` 拆成 chip（顺序与用词照原文）。
#[must_use]
pub fn vna_look_chips(look: &str) -> Vec<&str> {
  look
    .split(" / ")
    .map(str::trim)
    .filter(|chip| !chip.is_empty())
    .collect()
}

/// 通道 chip 的分区：`S11` 蓝 / `S21` 绿 / `SWR`、`圆图` 紫 / `TDR` 金 / `平衡度` 行动色。
#[must_use]
pub fn vna_look_kind(chip: &str) -> VnaLookKind {
  match chip {
    "S11" => VnaLookKind::S11,
    "S21" => VnaLookKind::S21,
    "SWR" | "圆图" => VnaLookKind::Read,
    "TDR" => VnaLookKind::Mode,
    "平衡度" => VnaLookKind::Balance,
    _ => VnaLookKind::Other,
  }
}

/// SOLT 四件套的一件（由 `VNA_CONCEPTS` 第 5 条括注展开）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct VnaSoltMeta {
  pub letter: &'static str,
  pub key: &'static str,
  pub en: &'static str,
  pub cn: &'static str,
}

/// SOLT 四件套：`短 / 开 / 载 / 通` 与英文缩写一一对应。
pub const VNA_SOLT: [VnaSoltMeta; 4] = [
  VnaSoltMeta {
    letter: "S",
    key: "short",
    en: "SHORT",
    cn: "短路",
  },
  VnaSoltMeta {
    letter: "O",
    key: "open",
    en: "OPEN",
    cn: "开路",
  },
  VnaSoltMeta {
    letter: "L",
    key: "load",
    en: "LOAD",
    cn: "负载",
  },
  VnaSoltMeta {
    letter: "T",
    key: "thru",
    en: "THRU",
    cn: "直通",
  },
];

/// 一条复校触发（由校准步骤的条件拆开）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct VnaRecalMeta {
  pub key: &'static str,
  pub word: &'static str,
  pub action: &'static str,
}

/// 3 条复校触发：先预热后校准，改频率范围或线缆后重新校准。
pub const VNA_RECAL: [VnaRecalMeta; 3] = [
  VnaRecalMeta {
    key: "warmup",
    word: "开机预热后",
    action: "校准",
  },
  VnaRecalMeta {
    key: "frequency",
    word: "频率范围改变",
    action: "重新校准",
  },
  VnaRecalMeta {
    key: "cable",
    word: "线缆改变",
    action: "重新校准",
  },
];

/// 按落点槽位取核心概念在 [`VNA_CONCEPTS`] 里的下标。
#[must_use]
pub fn vna_concept_index(slot: &str) -> Option<usize> {
  VNA_CONCEPT_META.iter().position(|meta| meta.slot == slot)
}

/// 按落点槽位取测量步骤在 [`VNA_STEPS`] 里的下标。
#[must_use]
pub fn vna_step_index(slot: &str) -> Option<usize> {
  VNA_STEP_META.iter().position(|meta| meta.slot == slot)
}

/// 02–05 测量四法在 [`VNA_STEPS`] 里的源下标（跳过校准门承担的 01 校准）。
#[must_use]
pub fn vna_procedure_indices() -> Vec<usize> {
  VNA_STEP_META
    .iter()
    .enumerate()
    .filter(|(_, meta)| meta.slot != "cal")
    .map(|(index, _)| index)
    .collect()
}

/// 校准门收拢的条目数（核心概念 05 + 流程 01）。
#[must_use]
pub fn vna_cal_item_count() -> usize {
  let concepts = VNA_CONCEPT_META
    .iter()
    .filter(|meta| meta.slot == "cal")
    .count();
  let steps = VNA_STEP_META
    .iter()
    .filter(|meta| meta.slot == "cal")
    .count();
  concepts + steps
}

/// 01 参数屏承载的核心概念条数（05 校准由 02 校准门承担，不重复计数）。
#[must_use]
pub fn vna_screen_concept_count() -> usize {
  VNA_CONCEPT_META
    .iter()
    .filter(|meta| meta.slot != "cal")
    .count()
}

/// S 参数条数（S11 / S21 两条）。
#[must_use]
pub fn vna_param_count() -> usize {
  VNA_CONCEPT_META
    .iter()
    .filter(|meta| meta.slot == "s11" || meta.slot == "s21")
    .count()
}

/// 正文段数：5 概念 × 2 + 5 流程 × 2 + 5 对象 × 3 = 35。
#[must_use]
pub fn vna_segment_count() -> usize {
  VNA_CONCEPTS.len() * 2 + VNA_STEPS.len() * 2 + VNA_USES.len() * 3
}

/// 唯一原文串数：5 概念 2 字段 + 5 流程 2 字段 + 5 对象 3 字段里不同的字符串。
#[must_use]
pub fn vna_unique_string_count() -> usize {
  let mut strings = std::collections::BTreeSet::new();
  for (term, desc) in VNA_CONCEPTS {
    strings.insert(*term);
    strings.insert(*desc);
  }
  for (name, desc) in VNA_STEPS {
    strings.insert(*name);
    strings.insert(*desc);
  }
  for (name, look, why) in VNA_USES {
    strings.insert(*name);
    strings.insert(*look);
    strings.insert(*why);
  }
  strings.len()
}

#[cfg(test)]
mod tests {
  use std::collections::BTreeSet;

  use super::*;

  #[test]
  fn vna_data_populated() {
    assert!(VNA_CONCEPTS.len() >= 4);
    assert!(!VNA_STEPS.is_empty());
    assert!(!VNA_USES.is_empty());
  }

  #[test]
  fn counts_derive_from_the_source_tables() {
    assert_eq!(VNA_CONCEPTS.len(), 5);
    assert_eq!(VNA_STEPS.len(), 5);
    assert_eq!(VNA_USES.len(), 5);
    assert_eq!(vna_segment_count(), 35);
    assert_eq!(vna_unique_string_count(), 33);
    assert_eq!(vna_screen_concept_count(), 4);
    assert_eq!(vna_param_count(), 2);
    assert_eq!(VNA_SOLT.len(), 4);
    assert_eq!(vna_cal_item_count(), 2);
    assert_eq!(vna_procedure_indices(), vec![1, 2, 3, 4]);
    assert_eq!(vna_concept_index("rl"), Some(3));
    assert_eq!(vna_step_index("cal"), Some(0));
    assert_eq!(vna_concept_index("missing"), None);
    assert_eq!(vna_step_index("missing"), None);
  }

  #[test]
  fn meta_tables_match_the_source_rows() {
    assert_eq!(VNA_CONCEPT_META.len(), VNA_CONCEPTS.len());
    assert_eq!(VNA_STEP_META.len(), VNA_STEPS.len());
    assert_eq!(VNA_USE_META.len(), VNA_USES.len());
    let unique = |keys: Vec<&'static str>| {
      let mut seen = BTreeSet::new();
      for key in keys {
        assert!(seen.insert(key), "重复键：{key}");
      }
    };
    unique(VNA_CONCEPT_META.iter().map(|m| m.slot).collect());
    unique(VNA_STEP_META.iter().map(|m| m.slot).collect());
    unique(VNA_USE_META.iter().map(|m| m.key).collect());
    unique(VNA_SOLT.iter().map(|m| m.key).collect());
    unique(VNA_RECAL.iter().map(|m| m.key).collect());
  }

  #[test]
  fn concept_meta_short_keys_come_from_the_source_rows() {
    for (index, meta) in VNA_CONCEPT_META.iter().enumerate() {
      let (term, desc) = VNA_CONCEPTS[index];
      for piece in meta.short.split(" · ").flat_map(|s| s.split(" / ")) {
        let piece = piece.trim();
        assert!(
          term.contains(piece) || desc.contains(piece),
          "概念 {} 的摘词「{piece}」应来自术语或说明",
          index + 1
        );
      }
      assert!(!meta.en.is_empty());
    }
  }

  #[test]
  fn step_and_use_words_come_from_the_source_rows() {
    for (index, meta) in VNA_STEP_META.iter().enumerate() {
      let (name, _) = VNA_STEPS[index];
      assert!(
        name.contains(meta.word),
        "步骤 {} 的短名「{}」应来自步骤名",
        index + 1,
        meta.word
      );
      assert!(!meta.tag.is_empty() && !meta.short.is_empty() && !meta.en.is_empty());
    }
    for meta in VNA_USE_META {
      assert!(!meta.en.is_empty());
    }
    assert_eq!(
      VNA_CONCEPTS[4].1.matches("短路").count(),
      1,
      "SOLT 括注里应有短路"
    );
    for solt in VNA_SOLT {
      assert!(
        VNA_CONCEPTS[4].1.contains(solt.cn),
        "SOLT 的「{}」应来自校准说明",
        solt.cn
      );
    }
    let solt_word = VNA_CONCEPTS[4].1;
    let order: Vec<usize> = VNA_SOLT
      .iter()
      .map(|solt| solt_word.find(solt.cn).unwrap_or(0))
      .collect();
    assert!(order.windows(2).all(|pair| pair[0] < pair[1]));
    assert_eq!(
      VNA_SOLT.iter().map(|solt| solt.letter).collect::<String>(),
      "SOLT"
    );
    let (_, cal_desc) = VNA_STEPS[0];
    let [warmup, frequency, cable] = VNA_RECAL;
    assert!(cal_desc.contains(warmup.word));
    assert_eq!(warmup.action, "校准");
    assert_eq!(frequency.action, "重新校准");
    assert_eq!(cable.action, "重新校准");
    assert!(cal_desc.contains("频率范围") && cal_desc.contains("线缆"));
    assert_eq!(frequency.key, "frequency");
    assert_eq!(cable.key, "cable");
  }

  #[test]
  fn look_chips_split_and_classify() {
    for (index, _meta) in VNA_USE_META.iter().enumerate() {
      let (_, look, _) = VNA_USES[index];
      let chips = vna_look_chips(look);
      assert!(!chips.is_empty());
      assert_eq!(chips.join(" / "), look);
      assert!(
        chips
          .iter()
          .all(|chip| vna_look_kind(chip) != VnaLookKind::Other),
        "对象 {} 的通道都能分区：{look}",
        index + 1
      );
    }
    assert_eq!(vna_look_chips("S11 / SWR / 圆图"), ["S11", "SWR", "圆图"]);
    assert_eq!(vna_look_kind("S11").as_str(), "s11");
    assert_eq!(vna_look_kind("S21").as_str(), "s21");
    assert_eq!(vna_look_kind("SWR").as_str(), "read");
    assert_eq!(vna_look_kind("圆图").as_str(), "read");
    assert_eq!(vna_look_kind("TDR").as_str(), "mode");
    assert_eq!(vna_look_kind("平衡度").as_str(), "balance");
    assert_eq!(vna_look_kind("其他").as_str(), "other");
  }

  #[test]
  fn tones_follow_the_design_order() {
    assert_eq!(
      VNA_CONCEPT_META.map(|meta| meta.tone),
      ["accent", "blue", "green", "violet", "gold"]
    );
    assert_eq!(
      VNA_CONCEPT_META.map(|meta| meta.slot),
      ["instrument", "s11", "s21", "rl", "cal"]
    );
    assert_eq!(
      VNA_STEP_META.map(|meta| meta.tone),
      ["gold", "blue", "green", "blue", "violet"]
    );
    assert_eq!(
      VNA_USE_META.map(|meta| meta.tone),
      ["blue", "green", "blue", "green", "violet"]
    );
  }

  #[test]
  fn return_loss_splits_formula_and_tail() {
    let (head, tail) = split_vna_return_loss(VNA_CONCEPTS[3].1);
    assert_eq!(head, "RL = -20·lg|Γ|，");
    assert_eq!(tail, "越大匹配越好。");
    assert_eq!(format!("{head}{tail}"), VNA_CONCEPTS[3].1);
    let english = "RL = -20·lg|Γ|; the larger the value, the better the match.";
    let (head, tail) = split_vna_return_loss(english);
    assert_eq!(head, "RL = -20·lg|Γ|; ");
    assert_eq!(tail, "the larger the value, the better the match.");
    assert_eq!(format!("{head}{tail}"), english);
    let spanish = "RL = -20·lg|Γ|; cuanto mayor sea el valor, mejor la adaptación.";
    let (head, tail) = split_vna_return_loss(spanish);
    assert_eq!(head, "RL = -20·lg|Γ|; ");
    assert_eq!(tail, "cuanto mayor sea el valor, mejor la adaptación.");
    assert_eq!(format!("{head}{tail}"), spanish);
    assert_eq!(split_vna_return_loss("另一种说法"), ("另一种说法", ""));
    assert_eq!(split_vna_return_loss(""), ("", ""));
  }
}
