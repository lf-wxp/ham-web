//! 电子元件与电路基础：常见元件、基本电路单元与关键公式速查。

/// 常见电子元件。
pub const COMPONENTS: &[(&str, &str, &str)] = &[
  (
    "电阻",
    "R，单位 Ω",
    "限制电流、分压、限流，阻值用色环或数码表示。",
  ),
  (
    "电容",
    "C，单位 F（常用 μF/nF/pF）",
    "储存电荷、隔直流通交流、滤波、耦合。",
  ),
  (
    "电感",
    "L，单位 H（常用 mH/μH）",
    "储存磁场能量、通直流阻交流、构成谐振回路。",
  ),
  ("二极管", "D", "单向导电，用于整流、检波、稳压、保护。"),
  (
    "发光二极管",
    "LED",
    "正向导通发光，常作指示灯，需串限流电阻。",
  ),
  (
    "三极管",
    "Q（BJT）",
    "电流放大器件，基极小电流控制集电极大电流。",
  ),
  (
    "场效应管",
    "Q（FET）",
    "电压控制器件，输入阻抗高，用于放大与开关。",
  ),
  ("变压器", "T", "利用互感变换电压、做阻抗匹配与隔离。"),
  ("晶振", "X", "压电效应产生稳定频率，用于本振与时钟。"),
  ("保险丝", "F", "电流过大时熔断，保护电路与设备。"),
];

/// 基本电路单元。
pub const CIRCUITS: &[(&str, &str)] = &[
  (
    "串联",
    "电流处处相等，总电阻 R = R1 + R2 + …，总电压等于各分压之和。",
  ),
  (
    "并联",
    "电压相等，总电阻倒数 1/R = 1/R1 + 1/R2 + …，总电流等于各支路电流之和。",
  ),
  (
    "LC 谐振回路",
    "电感与电容组成，谐振频率 f = 1/(2π√(LC))，用于选频与滤波。",
  ),
  ("半波整流", "单只二极管，只通过正半周，输出脉动直流。"),
  (
    "桥式整流",
    "四只二极管组成电桥，正负半周都利用，输出更平滑。",
  ),
  ("滤波", "电容滤波减小纹波，电感滤波平滑电流。"),
  ("共发射极放大", "最常用放大电路，输入输出反相，增益高。"),
  (
    "振荡器",
    "正反馈 + 选频网络，产生连续波，是发射机本振的核心。",
  ),
];

/// 关键公式。
pub const FORMULAS: &[(&str, &str)] = &[
  ("欧姆定律", "U = I × R（电压 = 电流 × 电阻）。"),
  ("电功率", "P = U × I = I²R = U²/R，单位 W。"),
  ("串联电阻", "R = R1 + R2 + R3 + …。"),
  (
    "并联电阻",
    "1/R = 1/R1 + 1/R2 + …（两电阻：R = R1·R2/(R1+R2)）。",
  ),
  (
    "谐振频率",
    "f = 1 / (2π√(LC))，f 单位 Hz、L 单位 H、C 单位 F。",
  ),
  ("RC 时间常数", "τ = R × C，单位 s，决定充放电快慢。"),
  ("波长与频率", "λ = c / f，c = 3×10⁸ m/s。"),
  (
    "dB 换算",
    "功率增益 dB = 10·lg(P₂/P₁)；电压增益 dB = 20·lg(U₂/U₁)。",
  ),
];

/// 元件分组（按原文用途归成 3 组；组名与提示只从原文摘词，不新增术语）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ElectronicPartGroup {
  pub key: &'static str,
  pub tone: &'static str,
  pub name: &'static str,
  pub en: &'static str,
  pub hint: &'static str,
}

/// 三组元件的顺序：无源 → 半导体 → 磁、时钟与保护（组内保持 [`COMPONENTS`] 源顺序）。
pub const ELECTRONIC_PART_GROUPS: [ElectronicPartGroup; 3] = [
  ElectronicPartGroup {
    key: "passive",
    tone: "blue",
    name: "无源三件",
    en: "PASSIVE · R C L",
    hint: "限流 · 储能 · 储能",
  },
  ElectronicPartGroup {
    key: "semi",
    tone: "accent",
    name: "半导体四件",
    en: "SEMICONDUCTOR",
    hint: "单向 · 发光 · 放大 · 开关",
  },
  ElectronicPartGroup {
    key: "mag",
    tone: "gold",
    name: "磁、时钟与保护",
    en: "MAGNETICS & PROTECTION",
    hint: "互感 · 压电 · 熔断",
  },
];

/// 一条元件的呈现元数据（与 [`COMPONENTS`] 源顺序一一对应）。
///
/// `symbol` 是通用元件符号的键（只表达接线与极性，不标型号、阻容值或封装）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ElectronicPartMeta {
  pub group: &'static str,
  pub symbol: &'static str,
}

/// 10 种元件的呈现元数据。
pub const ELECTRONIC_PART_META: [ElectronicPartMeta; 10] = [
  ElectronicPartMeta {
    group: "passive",
    symbol: "r",
  },
  ElectronicPartMeta {
    group: "passive",
    symbol: "c",
  },
  ElectronicPartMeta {
    group: "passive",
    symbol: "l",
  },
  ElectronicPartMeta {
    group: "semi",
    symbol: "d",
  },
  ElectronicPartMeta {
    group: "semi",
    symbol: "led",
  },
  ElectronicPartMeta {
    group: "semi",
    symbol: "bjt",
  },
  ElectronicPartMeta {
    group: "semi",
    symbol: "fet",
  },
  ElectronicPartMeta {
    group: "mag",
    symbol: "tr",
  },
  ElectronicPartMeta {
    group: "mag",
    symbol: "xtal",
  },
  ElectronicPartMeta {
    group: "mag",
    symbol: "fuse",
  },
];

/// 电路泳道（按原文描述归成 4 条；泳道名与提示只说明读法，不新增电路）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ElectronicLane {
  pub key: &'static str,
  pub no: &'static str,
  pub tone: &'static str,
  pub name: &'static str,
  pub en: &'static str,
  pub hint: &'static str,
}

/// 四条泳道的顺序 = [`CIRCUITS`] 源顺序的归并：连接 2 / 选频 1 / 整流与滤波 3 / 放大与振荡 2。
pub const ELECTRONIC_LANES: [ElectronicLane; 4] = [
  ElectronicLane {
    key: "connect",
    no: "L1",
    tone: "blue",
    name: "连接",
    en: "CONNECT",
    hint: "电流 / 电压的分与合",
  },
  ElectronicLane {
    key: "select",
    no: "L2",
    tone: "gold",
    name: "选频",
    en: "RESONANCE",
    hint: "LC 决定谐振频率",
  },
  ElectronicLane {
    key: "rect",
    no: "L3",
    tone: "accent",
    name: "整流与滤波",
    en: "RECTIFY",
    hint: "交流 → 脉动直流 → 平滑",
  },
  ElectronicLane {
    key: "amp",
    no: "L4",
    tone: "green",
    name: "放大与振荡",
    en: "AMPLIFY",
    hint: "增益与正反馈",
  },
];

/// 一条电路单元的呈现元数据（与 [`CIRCUITS`] 源顺序一一对应）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ElectronicCircuitMeta {
  pub lane: &'static str,
}

/// 8 个电路单元的呈现元数据。
pub const ELECTRONIC_CIRCUIT_META: [ElectronicCircuitMeta; 8] = [
  ElectronicCircuitMeta { lane: "connect" },
  ElectronicCircuitMeta { lane: "connect" },
  ElectronicCircuitMeta { lane: "select" },
  ElectronicCircuitMeta { lane: "rect" },
  ElectronicCircuitMeta { lane: "rect" },
  ElectronicCircuitMeta { lane: "rect" },
  ElectronicCircuitMeta { lane: "amp" },
  ElectronicCircuitMeta { lane: "amp" },
];

/// 公式主行里的一行：表达式与随行的短说明。
///
/// `expr` 必须是原句里的连续子串（原句仍在 [`FORMULAS`] 里整句保留）；
/// `note` 是读者向的短说明（单位 / 括号注或一句读法）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ElectronicFormulaLine {
  pub expr: &'static str,
  pub note: &'static str,
}

/// 一条公式的呈现元数据（与 [`FORMULAS`] 源顺序一一对应）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ElectronicFormulaMeta {
  pub key: &'static str,
  pub tag: &'static str,
  pub tone: &'static str,
  pub lines: &'static [ElectronicFormulaLine],
}

/// 8 条公式的呈现元数据；`key` 用于把说明行映射到界面词条。
pub const ELECTRONIC_FORMULA_META: [ElectronicFormulaMeta; 8] = [
  ElectronicFormulaMeta {
    key: "ohm",
    tag: "直流",
    tone: "blue",
    lines: &[ElectronicFormulaLine {
      expr: "U = I × R",
      note: "电压 = 电流 × 电阻",
    }],
  },
  ElectronicFormulaMeta {
    key: "power",
    tag: "W",
    tone: "accent",
    lines: &[ElectronicFormulaLine {
      expr: "P = U × I = I²R = U²/R",
      note: "单位 W",
    }],
  },
  ElectronicFormulaMeta {
    key: "series",
    tag: "R",
    tone: "blue",
    lines: &[ElectronicFormulaLine {
      expr: "R = R1 + R2 + R3 + …",
      note: "逐只相加",
    }],
  },
  ElectronicFormulaMeta {
    key: "parallel",
    tag: "R",
    tone: "blue",
    lines: &[
      ElectronicFormulaLine {
        expr: "1/R = 1/R1 + 1/R2 + …",
        note: "倒数相加",
      },
      ElectronicFormulaLine {
        expr: "R = R1·R2/(R1+R2)",
        note: "两电阻简式",
      },
    ],
  },
  ElectronicFormulaMeta {
    key: "resonance",
    tag: "Hz",
    tone: "gold",
    lines: &[ElectronicFormulaLine {
      expr: "f = 1 / (2π√(LC))",
      note: "f：Hz · L：H · C：F",
    }],
  },
  ElectronicFormulaMeta {
    key: "rc",
    tag: "s",
    tone: "green",
    lines: &[ElectronicFormulaLine {
      expr: "τ = R × C",
      note: "单位 s · 决定充放电快慢",
    }],
  },
  ElectronicFormulaMeta {
    key: "wavelength",
    tag: "λ",
    tone: "gold",
    lines: &[ElectronicFormulaLine {
      expr: "λ = c / f",
      note: "c = 3×10⁸ m/s",
    }],
  },
  ElectronicFormulaMeta {
    key: "db",
    tag: "dB",
    tone: "accent",
    lines: &[
      ElectronicFormulaLine {
        expr: "dB = 10·lg(P₂/P₁)",
        note: "功率增益",
      },
      ElectronicFormulaLine {
        expr: "dB = 20·lg(U₂/U₁)",
        note: "电压增益",
      },
    ],
  },
];

/// 一道四选一识别题：正确元件下标与打乱后的四个元件下标（都指向 [`COMPONENTS`]）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ElectronicsQuizQuestion {
  pub answer: usize,
  pub options: [usize; 4],
}

impl ElectronicsQuizQuestion {
  /// 题面：正确那条的「符号 / 单位」串。
  #[must_use]
  pub fn prompt(&self) -> &'static str {
    COMPONENTS[self.answer].1
  }

  /// 正确答案的元件名。
  #[must_use]
  pub fn answer_name(&self) -> &'static str {
    COMPONENTS[self.answer].0
  }

  /// 第 `position` 个选项的元件名。
  #[must_use]
  pub fn option_name(&self, position: usize) -> &'static str {
    COMPONENTS[self.options[position]].0
  }
}

/// 从 [`COMPONENTS`] 里随机抽一道四选一识别题（正确项 + 3 个不同的干扰项，顺序已打乱）。
///
/// 题干取「符号 / 单位」列，选项只取元件名；池不足 4 条或凑不齐 4 个不同选项时返回 `None`。
#[must_use]
pub fn electronics_quiz_question(rng: &mut impl FnMut() -> f64) -> Option<ElectronicsQuizQuestion> {
  let pick = crate::exam::pick_four_choices(COMPONENTS, |row| row.0, rng)?;
  Some(ElectronicsQuizQuestion {
    answer: pick.answer,
    options: pick.options,
  })
}

/// 按分组 key 取分组下标。
#[must_use]
pub fn electronics_part_group_index(key: &str) -> Option<usize> {
  ELECTRONIC_PART_GROUPS
    .iter()
    .position(|group| group.key == key)
}

/// 分组内的元件下标（保持 [`COMPONENTS`] 源顺序）。
#[must_use]
pub fn electronics_part_group_indices(key: &str) -> Vec<usize> {
  ELECTRONIC_PART_META
    .iter()
    .enumerate()
    .filter(|(_, meta)| meta.group == key)
    .map(|(index, _)| index)
    .collect()
}

/// 分组内的元件件数。
#[must_use]
pub fn electronics_part_group_count(key: &str) -> usize {
  ELECTRONIC_PART_META
    .iter()
    .filter(|meta| meta.group == key)
    .count()
}

/// 按泳道 key 取泳道下标。
#[must_use]
pub fn electronics_lane_index(key: &str) -> Option<usize> {
  ELECTRONIC_LANES.iter().position(|lane| lane.key == key)
}

/// 泳道内的电路单元下标（保持 [`CIRCUITS`] 源顺序）。
#[must_use]
pub fn electronics_circuit_indices(lane: &str) -> Vec<usize> {
  ELECTRONIC_CIRCUIT_META
    .iter()
    .enumerate()
    .filter(|(_, meta)| meta.lane == lane)
    .map(|(index, _)| index)
    .collect()
}

/// 正文段数：10 元件 × 3 + 8 电路 × 2 + 8 公式 × 2 = 62。
#[must_use]
pub fn electronics_segment_count() -> usize {
  COMPONENTS.len() * 3 + CIRCUITS.len() * 2 + FORMULAS.len() * 2
}

#[cfg(test)]
mod tests {
  use std::collections::BTreeSet;

  use super::*;

  fn lcg() -> impl FnMut() -> f64 {
    let mut state = 7u64;
    move || {
      state = state
        .wrapping_mul(6364136223846793005)
        .wrapping_add(1442695040888963407);
      ((state >> 11) as f64) / ((1u64 << 53) as f64)
    }
  }

  #[test]
  fn electronics_data_populated() {
    assert!(COMPONENTS.len() >= 8);
    assert!(CIRCUITS.len() >= 6);
    assert!(FORMULAS.len() >= 6);
    for (name, unit, desc) in COMPONENTS {
      assert!(!name.is_empty());
      assert!(!unit.is_empty());
      assert!(!desc.is_empty());
    }
    assert_eq!(electronics_segment_count(), 62);
  }

  #[test]
  fn part_meta_and_groups_follow_the_source_order() {
    assert_eq!(ELECTRONIC_PART_META.len(), COMPONENTS.len());
    assert_eq!(ELECTRONIC_PART_GROUPS.len(), 3);
    let group_keys: Vec<&str> = ELECTRONIC_PART_GROUPS.iter().map(|g| g.key).collect();
    assert_eq!(group_keys, ["passive", "semi", "mag"]);
    assert_eq!(
      ELECTRONIC_PART_GROUPS.map(|g| g.tone),
      ["blue", "accent", "gold"]
    );
    assert_eq!(electronics_part_group_count("passive"), 3);
    assert_eq!(electronics_part_group_count("semi"), 4);
    assert_eq!(electronics_part_group_count("mag"), 3);
    assert_eq!(electronics_part_group_indices("passive"), vec![0, 1, 2]);
    assert_eq!(electronics_part_group_indices("semi"), vec![3, 4, 5, 6]);
    assert_eq!(electronics_part_group_indices("mag"), vec![7, 8, 9]);
    assert_eq!(electronics_part_group_index("semi"), Some(1));
    assert_eq!(electronics_part_group_index("missing"), None);
    for meta in ELECTRONIC_PART_META {
      assert!(
        electronics_part_group_index(meta.group).is_some(),
        "未知分组：{}",
        meta.group
      );
      assert!(!meta.symbol.is_empty());
    }
    for group in ELECTRONIC_PART_GROUPS {
      assert!(!group.name.is_empty() && !group.en.is_empty() && !group.hint.is_empty());
    }
    let symbols: BTreeSet<&str> = ELECTRONIC_PART_META.iter().map(|m| m.symbol).collect();
    assert_eq!(symbols.len(), COMPONENTS.len(), "十个符号各不相同");
  }

  #[test]
  fn circuit_lanes_partition_the_source_rows_in_order() {
    assert_eq!(ELECTRONIC_CIRCUIT_META.len(), CIRCUITS.len());
    let lane_keys: Vec<&str> = ELECTRONIC_LANES.iter().map(|l| l.key).collect();
    assert_eq!(lane_keys, ["connect", "select", "rect", "amp"]);
    assert_eq!(ELECTRONIC_LANES.map(|l| l.no), ["L1", "L2", "L3", "L4"]);
    assert_eq!(
      ELECTRONIC_LANES.map(|l| l.tone),
      ["blue", "gold", "accent", "green"]
    );
    assert_eq!(electronics_circuit_indices("connect"), vec![0, 1]);
    assert_eq!(electronics_circuit_indices("select"), vec![2]);
    assert_eq!(electronics_circuit_indices("rect"), vec![3, 4, 5]);
    assert_eq!(electronics_circuit_indices("amp"), vec![6, 7]);
    assert_eq!(electronics_lane_index("rect"), Some(2));
    assert_eq!(electronics_lane_index("missing"), None);
    for meta in ELECTRONIC_CIRCUIT_META {
      assert!(
        electronics_lane_index(meta.lane).is_some(),
        "未知泳道：{}",
        meta.lane
      );
    }
    for lane in ELECTRONIC_LANES {
      assert!(!lane.name.is_empty() && !lane.en.is_empty() && !lane.hint.is_empty());
    }
  }

  #[test]
  fn formula_lines_are_excerpts_of_the_source_sentences() {
    assert_eq!(ELECTRONIC_FORMULA_META.len(), FORMULAS.len());
    let mut keys = BTreeSet::new();
    for (index, meta) in ELECTRONIC_FORMULA_META.iter().enumerate() {
      let (_, text) = FORMULAS[index];
      assert!(keys.insert(meta.key), "重复公式键：{}", meta.key);
      assert!(!meta.tag.is_empty());
      assert!(
        matches!(meta.tone, "blue" | "accent" | "gold" | "green"),
        "未知色相：{}",
        meta.tone
      );
      assert!(!meta.lines.is_empty());
      for line in meta.lines {
        assert!(
          text.contains(line.expr),
          "公式 {} 的主行「{}」应是原句子串：{text}",
          index + 1,
          line.expr
        );
        assert!(!line.note.is_empty());
      }
    }
  }

  #[test]
  fn quiz_question_has_four_unique_options_with_the_answer() {
    let mut rng = lcg();
    let mut seen = BTreeSet::new();
    for _ in 0..200 {
      let question = electronics_quiz_question(&mut rng).expect("ten components yield a question");
      assert_eq!(question.prompt(), COMPONENTS[question.answer].1);
      assert_eq!(question.answer_name(), COMPONENTS[question.answer].0);
      let options: Vec<usize> = question.options.to_vec();
      let unique: BTreeSet<usize> = options.iter().copied().collect();
      assert_eq!(unique.len(), 4, "四个选项互不相同");
      assert!(options.contains(&question.answer), "选项包含正确项");
      for position in 0..4 {
        assert_eq!(
          question.option_name(position),
          COMPONENTS[question.options[position]].0
        );
      }
      seen.insert(question.answer);
    }
    assert_eq!(seen.len(), COMPONENTS.len(), "200 次抽取应覆盖全部元件");
  }
}
