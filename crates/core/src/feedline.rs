//! 天线匹配与馈线：同轴电缆、平衡线、巴伦、天调与驻波比。

/// 常见馈线。
pub const FEEDLINES: &[(&str, &str, &str)] = &[
  (
    "RG-58",
    "50 Ω",
    "细同轴，损耗较高（14MHz 约 6 dB/100m），适合短距离与便携。",
  ),
  (
    "RG-8X",
    "50 Ω",
    "细同轴，损耗适中（14MHz 约 4 dB/100m），常用。",
  ),
  (
    "RG-213",
    "50 Ω",
    "粗同轴，损耗低（14MHz 约 3 dB/100m），基地台常用。",
  ),
  (
    "RG-174",
    "50 Ω",
    "极细同轴，损耗高（14MHz 约 11 dB/100m），仅用于短跳线。",
  ),
  (
    "LMR-400",
    "50 Ω",
    "低损耗粗同轴（14MHz 约 2 dB/100m），UHF/高频段表现好。",
  ),
  (
    "75 Ω 同轴（RG-59 / RG-6）",
    "75 Ω",
    "电视用，业余中用作接收与特殊匹配。速度因子随介质而异：实体聚乙烯 RG-59 约 0.66，泡沫介质的 RG-6 约 0.82。",
  ),
  (
    "平行双线 / 梯形线",
    "300/450 Ω",
    "平衡馈线，损耗极低，需配巴伦转换；450Ω 梯形线速度因子约 0.88–0.95。",
  ),
];

/// 馈线规格：特性阻抗、速度因子与参考损耗。
///
/// 损耗为厂家数据表的典型值（dB/100 m，良好接头、常温）。实际值随线材批次、
/// 弯曲、进水老化而变差，用作估算而非保证值。
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct FeedlineSpec {
  /// 名称。
  pub name: &'static str,
  /// 特性阻抗（Ω）。
  pub z0_ohm: f64,
  /// 速度因子（电磁波在缆中速度与真空光速之比），决定线缆中的波长缩短。
  pub velocity_factor: f64,
  /// 参考损耗点 `(MHz, dB/100 m)`，按频率升序。
  pub loss: &'static [(f64, f64)],
}

/// 常用馈线的速度因子与损耗数据。
pub const FEEDLINE_SPECS: &[FeedlineSpec] = &[
  FeedlineSpec {
    name: "RG-58",
    z0_ohm: 50.0,
    velocity_factor: 0.66,
    loss: &[
      (14.0, 6.2),
      (28.0, 8.9),
      (50.0, 11.8),
      (144.0, 20.7),
      (432.0, 38.1),
    ],
  },
  FeedlineSpec {
    name: "RG-8X",
    z0_ohm: 50.0,
    velocity_factor: 0.79,
    loss: &[
      (14.0, 4.3),
      (28.0, 5.9),
      (50.0, 7.9),
      (144.0, 14.4),
      (432.0, 26.9),
    ],
  },
  FeedlineSpec {
    name: "RG-213",
    z0_ohm: 50.0,
    velocity_factor: 0.66,
    loss: &[
      (14.0, 3.0),
      (28.0, 4.3),
      (50.0, 5.6),
      (144.0, 10.2),
      (432.0, 19.0),
    ],
  },
  FeedlineSpec {
    name: "RG-174",
    z0_ohm: 50.0,
    velocity_factor: 0.66,
    loss: &[(14.0, 11.2), (50.0, 18.4), (144.0, 34.4)],
  },
  FeedlineSpec {
    name: "LMR-400",
    z0_ohm: 50.0,
    velocity_factor: 0.85,
    loss: &[
      (14.0, 2.0),
      (28.0, 2.6),
      (50.0, 3.6),
      (144.0, 6.2),
      (432.0, 10.8),
    ],
  },
  FeedlineSpec {
    name: "450Ω 梯形线",
    z0_ohm: 450.0,
    velocity_factor: 0.91,
    loss: &[(14.0, 0.3), (28.0, 0.4), (50.0, 0.6), (144.0, 1.0)],
  },
];

/// 按名称查馈线规格。
#[must_use]
pub fn feedline_spec(name: &str) -> Option<&'static FeedlineSpec> {
  FEEDLINE_SPECS.iter().find(|s| s.name == name)
}

/// 估算馈线损耗（dB）。
///
/// 频率落在两个参考点之间时按 √f 规律插值（同轴电缆的介质与导体损耗近似正比于 √f）；
/// 超出参考表范围时用最近的端点按 √f 外推。长度按线性折算。
#[must_use]
pub fn feedline_loss_db(spec: &FeedlineSpec, freq_mhz: f64, length_m: f64) -> f64 {
  if freq_mhz <= 0.0 || length_m <= 0.0 {
    return 0.0;
  }
  let table = spec.loss;
  let per_100m = if freq_mhz <= table[0].0 {
    table[0].1 * (freq_mhz / table[0].0).sqrt()
  } else if freq_mhz >= table[table.len() - 1].0 {
    let last = table[table.len() - 1];
    last.1 * (freq_mhz / last.0).sqrt()
  } else {
    let i = table
      .windows(2)
      .position(|w| freq_mhz <= w[1].0)
      .unwrap_or(0);
    let (f1, l1) = table[i];
    let (f2, l2) = table[i + 1];
    // 在 (f1,l1) 与 (f2,l2) 之间按 √f 插值：l = k·√f，两端各自定标后线性过渡。
    let k1 = l1 / f1.sqrt();
    let k2 = l2 / f2.sqrt();
    let t = (freq_mhz.sqrt() - f1.sqrt()) / (f2.sqrt() - f1.sqrt());
    (k1 + (k2 - k1) * t) * freq_mhz.sqrt()
  };
  per_100m * length_m / 100.0
}

/// 线缆中的波长（米）：真空波长 × 速度因子。
///
/// 做 1/4 波长变换线、共模扼流圈或巴伦时必须用线缆内波长，而不是自由空间波长。
#[must_use]
pub fn wavelength_in_line_m(freq_mhz: f64, velocity_factor: f64) -> f64 {
  if freq_mhz <= 0.0 {
    return 0.0;
  }
  299.792_458 / freq_mhz * velocity_factor
}

/// 匹配器件与概念。
pub const MATCHING: &[(&str, &str)] = &[
  (
    "巴伦 Balun",
    "平衡-不平衡转换器，连接平衡天线（偶极）与不平衡馈线（同轴），兼作阻抗变换（1:1、4:1、9:1）。",
  ),
  (
    "天线调谐器",
    "把天线系统阻抗变换到发射机所需的 50Ω，使末级输出满功率并保护功放；但不提高天线辐射效率，也不减小馈线损耗。",
  ),
  (
    "阻抗匹配",
    "源、馈线、负载三者阻抗一致时传输功率最大、反射最小。",
  ),
  (
    "驻波比 VSWR",
    "反射波与入射波叠加形成的驻波最大值与最小值之比，理想为 1:1。",
  ),
  (
    "反射系数",
    "反射电压与入射电压之比，|Γ| = (VSWR-1)/(VSWR+1)。",
  ),
  (
    "VSWR ↔ 回波损耗",
    "1.5:1 → 14.0 dB；2:1 → 9.5 dB；3:1 → 6.0 dB（RL = 20·lg(1/|Γ|)）。",
  ),
  (
    "回波损耗",
    "入射功率与反射功率之比的分贝数，越大表示匹配越好。惯例取**正值** RL = −20·lg|Γ| = 20·lg(1/|Γ|)；若仪表给出负值，那是 S11（反射系数 dB）。",
  ),
];

/// 失配程度与后果对照。
///
/// `回波损耗` 与 `失配损耗` 是两回事：前者是反射功率比（越大越好），
/// 后者是因此损失掉的功率（越小越好）。2:1 的失配损耗只有约 0.5 dB，
/// 常被高估 —— 真正的问题在于馈线上来回反射会成倍放大馈线本身的损耗。
pub const MISMATCH: &[(&str, &str)] = &[
  ("VSWR 1.0:1", "完全匹配，功率全部传输。"),
  (
    "VSWR 1.5:1",
    "反射约 4%，回波损耗 14.0 dB，失配损耗约 0.18 dB，可接受。",
  ),
  (
    "VSWR 2.0:1",
    "反射约 11%，回波损耗 9.5 dB，失配损耗约 0.51 dB，多数电台可正常工作。",
  ),
  (
    "VSWR 3.0:1",
    "反射约 25%，回波损耗 6.0 dB，失配损耗约 1.25 dB，电台可能自动降功率。",
  ),
  (
    "VSWR > 3:1",
    "反射严重，需检查天线或馈线。现代电台会自动降功率保护，不会立即损毁，但效率低下的馈线损耗会被反复反射放大。",
  ),
];

/// 馈线册按特性阻抗分成的三组（顺序即展示顺序）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum FeedlineGroup {
  /// 50 Ω 同轴。
  Coax50,
  /// 75 Ω 同轴。
  Coax75,
  /// 平衡馈线（平行双线 / 梯形线）。
  Balanced,
}

impl FeedlineGroup {
  /// 三组的展示顺序。
  pub const ALL: [Self; 3] = [Self::Coax50, Self::Coax75, Self::Balanced];

  /// 稳定的分组键（供页面表与测试对齐）。
  #[must_use]
  pub const fn key(self) -> &'static str {
    match self {
      Self::Coax50 => "coax50",
      Self::Coax75 => "coax75",
      Self::Balanced => "balanced",
    }
  }
}

/// 馈线速度因子的一行（型号 / 介质 + 说明句里的数值）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct FeedlineVelocityRow {
  /// 行标签键：`rg59-solid` / `rg6-foam` / `ladder-450`。
  pub label: &'static str,
  /// 说明句里写出的速度因子数值。
  pub value: &'static str,
}

const VELOCITY_75: &[FeedlineVelocityRow] = &[
  FeedlineVelocityRow {
    label: "rg59-solid",
    value: "0.66",
  },
  FeedlineVelocityRow {
    label: "rg6-foam",
    value: "0.82",
  },
];

const VELOCITY_LADDER: &[FeedlineVelocityRow] = &[FeedlineVelocityRow {
  label: "ladder-450",
  value: "0.88–0.95",
}];

/// 馈线册一行在呈现层的派生读数。
///
/// 这些值只从 `FEEDLINES` 的阻抗与说明句里摘出：`kind` 只取说明句开头的线型词，
/// `loss_db_per_100m` 只取「14MHz 约 N dB/100m」，`very_low_loss` 只认「损耗极低」。
/// 75Ω 同轴与梯形线原文没写 14MHz 数值，保持 `None`，不由 `FEEDLINE_SPECS` 补数。
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct FeedlineBenchRow {
  /// 所属分组。
  pub group: FeedlineGroup,
  /// 线型词键：`thin-coax` / `thick-coax` / `very-thin-coax` /
  /// `low-loss-thick-coax` / `tv` / `balanced`。
  pub kind: &'static str,
  /// 说明句里写出的 14 MHz 参考损耗（dB/100m）。
  pub loss_db_per_100m: Option<f64>,
  /// 速度因子行；50Ω 同轴没有。
  pub velocity_rows: &'static [FeedlineVelocityRow],
  /// 说明句里是否写明「损耗极低」。
  pub very_low_loss: bool,
}

/// 损耗条刻度上限（dB/100m）。
pub const FEEDLINE_LOSS_SCALE_DB: f64 = 12.0;

/// 从说明句里摘出「14MHz 约 N dB/100m」的 N；未写出时返回 `None`。
#[must_use]
pub fn reference_loss_db(desc: &str) -> Option<f64> {
  let rest = desc.split_once("14MHz 约 ")?.1;
  rest.split_once(" dB/100m")?.0.trim().parse().ok()
}

fn feedline_kind(desc: &str) -> Option<&'static str> {
  if desc.starts_with("低损耗粗同轴") {
    Some("low-loss-thick-coax")
  } else if desc.starts_with("极细同轴") {
    Some("very-thin-coax")
  } else if desc.starts_with("细同轴") {
    Some("thin-coax")
  } else if desc.starts_with("粗同轴") {
    Some("thick-coax")
  } else if desc.starts_with("电视用") {
    Some("tv")
  } else if desc.starts_with("平衡馈线") {
    Some("balanced")
  } else {
    None
  }
}

/// 第 `index` 条馈线的呈现派生（分组 / 线型词 / 损耗 / 速度因子）。
#[must_use]
pub fn feedline_bench_row(index: usize) -> Option<FeedlineBenchRow> {
  let &(_, z0, desc) = FEEDLINES.get(index)?;
  let group = match z0 {
    "50 Ω" => FeedlineGroup::Coax50,
    "75 Ω" => FeedlineGroup::Coax75,
    "300/450 Ω" => FeedlineGroup::Balanced,
    _ => return None,
  };
  let (velocity_rows, very_low_loss): (&'static [FeedlineVelocityRow], bool) = match group {
    FeedlineGroup::Coax50 => (&[], false),
    FeedlineGroup::Coax75 => (VELOCITY_75, false),
    FeedlineGroup::Balanced => (VELOCITY_LADDER, desc.contains("损耗极低")),
  };
  Some(FeedlineBenchRow {
    group,
    kind: feedline_kind(desc)?,
    loss_db_per_100m: reference_loss_db(desc),
    velocity_rows,
    very_low_loss,
  })
}

/// 一组在 `FEEDLINES` 里的条数（按源顺序计数）。
#[must_use]
pub fn feedline_group_count(group: FeedlineGroup) -> usize {
  (0..FEEDLINES.len())
    .filter(|&index| feedline_bench_row(index).is_some_and(|row| row.group == group))
    .count()
}

/// 损耗条百分比（0–12 dB/100m 线性）。
#[must_use]
pub fn feedline_loss_pct(db_per_100m: f64) -> f64 {
  (db_per_100m / FEEDLINE_LOSS_SCALE_DB * 100.0).clamp(0.0, 100.0)
}

/// 第 6 条原文里的三组 VSWR → 回波损耗换算（只拆行，不改写数值）。
pub const MATCHING_CONVERSIONS: &[(&str, &str)] =
  &[("1.5:1", "14.0 dB"), ("2:1", "9.5 dB"), ("3:1", "6.0 dB")];

/// 反射功率条的刻度上限（%）。
pub const MISMATCH_REFLECT_SCALE_PCT: f64 = 30.0;

/// 反射功率百分比。只有反射功率在 3:1 处有精确的整数下界。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ReflectedPct {
  Exact(u8),
  About(u8),
  GreaterThan(u8),
}

/// 3:1 的 dB 读数已舍入，超过该档时只能据此标方向，不能拿显示值作严格界限。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LossReading {
  /// 保留原文的小数位。
  Db(&'static str),
  /// 完全匹配时回波损耗趋于无穷，不显示有限读数。
  Unbounded,
  LowerThanAtThree,
  HigherThanAtThree,
}

/// 失配阶梯一档的呈现派生。
///
/// 1.5 / 2.0 / 3.0 三档的百分比、回波损耗与失配损耗逐字取自 `MISMATCH` 说明句；
/// 1.0 时没有反射，超过 3:1 时反射功率大于 25%，两项损耗与 3:1 的实际值比较。
/// `state` 与 `tone` 只从说明句语境摘出 / 着色，不新增判据。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct MismatchBenchStep {
  /// 档位文本（`1.0:1`、`> 3:1`）。
  pub vswr: &'static str,
  /// 图例与窄屏速览用的短档位（`1.0`、`>3`）。
  pub short: &'static str,
  /// 状态词键：`match` / `acceptable` / `most-rigs` / `may-derate` / `check`。
  pub state: &'static str,
  /// 色相键：`green` / `gold` / `accent` / `red`。
  pub tone: &'static str,
  /// 反射功率。
  pub reflected_pct: ReflectedPct,
  /// 回波损耗。
  pub return_loss: LossReading,
  /// 失配损耗。
  pub mismatch_loss: LossReading,
}

/// 五档失配阶梯（与 `MISMATCH` 同序）。
pub const MISMATCH_BENCH: &[MismatchBenchStep] = &[
  MismatchBenchStep {
    vswr: "1.0:1",
    short: "1.0",
    state: "match",
    tone: "green",
    reflected_pct: ReflectedPct::Exact(0),
    return_loss: LossReading::Unbounded,
    mismatch_loss: LossReading::Db("0"),
  },
  MismatchBenchStep {
    vswr: "1.5:1",
    short: "1.5",
    state: "acceptable",
    tone: "green",
    reflected_pct: ReflectedPct::About(4),
    return_loss: LossReading::Db("14.0"),
    mismatch_loss: LossReading::Db("0.18"),
  },
  MismatchBenchStep {
    vswr: "2.0:1",
    short: "2.0",
    state: "most-rigs",
    tone: "gold",
    reflected_pct: ReflectedPct::About(11),
    return_loss: LossReading::Db("9.5"),
    mismatch_loss: LossReading::Db("0.51"),
  },
  MismatchBenchStep {
    vswr: "3.0:1",
    short: "3.0",
    state: "may-derate",
    tone: "accent",
    reflected_pct: ReflectedPct::About(25),
    return_loss: LossReading::Db("6.0"),
    mismatch_loss: LossReading::Db("1.25"),
  },
  MismatchBenchStep {
    vswr: "> 3:1",
    short: ">3",
    state: "check",
    tone: "red",
    reflected_pct: ReflectedPct::GreaterThan(25),
    return_loss: LossReading::LowerThanAtThree,
    mismatch_loss: LossReading::HigherThanAtThree,
  },
];

/// 反射功率条宽度百分比（0–30% 线性，>25% 档按满条画）。
#[must_use]
pub fn reflected_bar_pct(step: &MismatchBenchStep) -> f64 {
  let value = match step.reflected_pct {
    ReflectedPct::GreaterThan(_) => MISMATCH_REFLECT_SCALE_PCT,
    ReflectedPct::Exact(value) | ReflectedPct::About(value) => f64::from(value),
  };
  (value / MISMATCH_REFLECT_SCALE_PCT * 100.0)
    .clamp(0.0, 100.0)
    .round()
}

/// 把读数里的小数点按语言改写：`decimal_comma` 为真时小数点写成逗号（西语），否则原样返回。
///
/// 覆盖源数据里统一以点号书写的读数：VSWR 比（`1.5:1` / `> 3:1`）、dB 读数（`14.0 dB`）、
/// 速度因子（`0.88–0.95`）与换算对（`1.5:1` / `14.0 dB`）。整数与无小数点文本不受影响。
#[must_use]
pub fn feedline_number(text: &str, decimal_comma: bool) -> String {
  if decimal_comma {
    text.replace('.', ",")
  } else {
    text.to_owned()
  }
}

/// 把说明句里的 `**强调**` 拆成（文本, 是否加粗）片段；没有标记时整段为普通文本。
///
/// 译文里没有 `**` 时返回单段普通文本；未闭合的 `**` 按普通文本处理。
#[must_use]
pub fn emphasis_parts(text: &str) -> Vec<(&str, bool)> {
  let mut parts = Vec::new();
  let mut rest = text;
  let mut bold = false;
  while let Some(pos) = rest.find("**") {
    if !bold && rest[pos + 2..].find("**").is_none() {
      break;
    }
    let (before, after) = rest.split_at(pos);
    if !before.is_empty() {
      parts.push((before, bold));
    }
    rest = &after[2..];
    bold = !bold;
  }
  if !rest.is_empty() {
    parts.push((rest, bold));
  }
  parts
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn feedline_data_populated() {
    assert!(FEEDLINES.len() >= 5);
    assert!(MATCHING.len() >= 5);
    assert!(MISMATCH.len() >= 4);
    for (name, z, desc) in FEEDLINES {
      assert!(!name.is_empty());
      assert!(!z.is_empty());
      assert!(!desc.is_empty());
    }
  }

  #[test]
  fn feedline_bench_groups_follow_source() {
    assert_eq!(FeedlineGroup::ALL.len(), 3);
    assert_eq!(
      FeedlineGroup::ALL.map(FeedlineGroup::key),
      ["coax50", "coax75", "balanced"]
    );
    assert_eq!(feedline_group_count(FeedlineGroup::Coax50), 5);
    assert_eq!(feedline_group_count(FeedlineGroup::Coax75), 1);
    assert_eq!(feedline_group_count(FeedlineGroup::Balanced), 1);

    let rows: Vec<FeedlineBenchRow> = (0..FEEDLINES.len())
      .map(|index| feedline_bench_row(index).expect("每个馈线条目都有派生行"))
      .collect();
    assert_eq!(rows.len(), FEEDLINES.len());
    assert_eq!(
      rows.iter().map(|row| row.kind).collect::<Vec<_>>(),
      [
        "thin-coax",
        "thin-coax",
        "thick-coax",
        "very-thin-coax",
        "low-loss-thick-coax",
        "tv",
        "balanced",
      ]
    );
    assert_eq!(
      rows
        .iter()
        .map(|row| row.loss_db_per_100m)
        .collect::<Vec<_>>(),
      [
        Some(6.0),
        Some(4.0),
        Some(3.0),
        Some(11.0),
        Some(2.0),
        None,
        None,
      ]
    );
    assert!(rows[0..5].iter().all(|row| row.velocity_rows.is_empty()));
    assert_eq!(
      rows[5].velocity_rows,
      &[
        FeedlineVelocityRow {
          label: "rg59-solid",
          value: "0.66"
        },
        FeedlineVelocityRow {
          label: "rg6-foam",
          value: "0.82"
        },
      ]
    );
    assert_eq!(
      rows[6].velocity_rows,
      &[FeedlineVelocityRow {
        label: "ladder-450",
        value: "0.88–0.95"
      }]
    );
    assert!(!rows[5].very_low_loss);
    assert!(rows[6].very_low_loss);
    for (index, row) in rows.iter().enumerate() {
      for vf in row.velocity_rows {
        assert!(
          FEEDLINES[index].2.contains(vf.value),
          "第 {} 条说明应含速度因子 {}",
          index + 1,
          vf.value
        );
      }
    }
    assert!(feedline_bench_row(FEEDLINES.len()).is_none());
  }

  #[test]
  fn feedline_bench_group_assignment_is_explicit() {
    let groups: Vec<FeedlineGroup> = (0..FEEDLINES.len())
      .map(|index| {
        feedline_bench_row(index)
          .map(|row| row.group)
          .expect("派生行")
      })
      .collect();
    assert_eq!(
      groups,
      [
        FeedlineGroup::Coax50,
        FeedlineGroup::Coax50,
        FeedlineGroup::Coax50,
        FeedlineGroup::Coax50,
        FeedlineGroup::Coax50,
        FeedlineGroup::Coax75,
        FeedlineGroup::Balanced,
      ]
    );
  }

  #[test]
  fn feedline_loss_bar_uses_linear_scale() {
    assert_eq!(reference_loss_db("x 14MHz 约 6 dB/100m y"), Some(6.0));
    assert_eq!(reference_loss_db("没有损耗数字"), None);
    let rows = [6.0, 4.0, 3.0, 11.0, 2.0];
    let pct: Vec<f64> = rows.iter().map(|&db| feedline_loss_pct(db)).collect();
    for (got, expected) in pct
      .iter()
      .zip([50.0, 100.0 / 3.0, 25.0, 1100.0 / 12.0, 50.0 / 3.0])
    {
      assert!((got - expected).abs() < 1e-9, "{got} != {expected}");
    }
    assert_eq!(FEEDLINE_LOSS_SCALE_DB, 12.0);
  }

  #[test]
  fn matching_conversions_appear_in_source() {
    for (vswr, rl) in MATCHING_CONVERSIONS {
      let pair = format!("{vswr} → {rl}");
      assert!(
        MATCHING[5].1.contains(&pair),
        "第 6 条原文应含换算「{pair}」"
      );
    }
  }

  #[test]
  fn mismatch_bench_matches_source() {
    assert_eq!(MISMATCH_BENCH.len(), MISMATCH.len());
    assert_eq!(
      MISMATCH_BENCH
        .iter()
        .map(|step| step.state)
        .collect::<Vec<_>>(),
      ["match", "acceptable", "most-rigs", "may-derate", "check"]
    );
    assert_eq!(
      MISMATCH_BENCH
        .iter()
        .map(|step| step.short)
        .collect::<Vec<_>>(),
      ["1.0", "1.5", "2.0", "3.0", ">3"]
    );
    assert_eq!(
      MISMATCH_BENCH
        .iter()
        .map(|step| step.tone)
        .collect::<Vec<_>>(),
      ["green", "green", "gold", "accent", "red"]
    );
    for (index, step) in MISMATCH_BENCH.iter().enumerate() {
      assert_eq!(MISMATCH[index].0, format!("VSWR {}", step.vswr));
    }
    // 中间三档的数字逐字来自说明句。
    for (index, (pct, rl, ml)) in [
      (1usize, (4, "14.0", "0.18")),
      (2, (11, "9.5", "0.51")),
      (3, (25, "6.0", "1.25")),
    ] {
      let step = MISMATCH_BENCH[index];
      let source = MISMATCH[index].1;
      assert_eq!(step.reflected_pct, ReflectedPct::About(pct));
      assert_eq!(step.return_loss, LossReading::Db(rl));
      assert_eq!(step.mismatch_loss, LossReading::Db(ml));
      assert!(source.contains(&format!("约 {pct}%")));
      assert!(source.contains(&format!("回波损耗 {rl} dB")));
      assert!(source.contains(&format!("失配损耗约 {ml} dB")));
    }
    assert_eq!(MISMATCH[0].1, "完全匹配，功率全部传输。");
    assert_eq!(MISMATCH_BENCH[0].reflected_pct, ReflectedPct::Exact(0));
    assert_eq!(MISMATCH_BENCH[0].return_loss, LossReading::Unbounded);
    assert_eq!(MISMATCH_BENCH[0].mismatch_loss, LossReading::Db("0"));
    assert!(MISMATCH[4].1.contains("需检查"));
    assert_eq!(
      MISMATCH_BENCH
        .iter()
        .map(reflected_bar_pct)
        .collect::<Vec<_>>(),
      [0.0, 13.0, 37.0, 83.0, 100.0]
    );
    assert_eq!(MISMATCH_REFLECT_SCALE_PCT, 30.0);
  }

  #[test]
  fn above_three_compares_losses_to_unrounded_values() {
    use crate::meters::{return_loss_db, rho_of_swr};

    // 刚超过 3:1 时，两项损耗仍分别在 6.0 以上、1.25 以下。
    let swr = 3.0005;
    let reflected = |swr| rho_of_swr(swr).powi(2);
    let mismatch_db = |swr| -10.0 * (1.0 - reflected(swr)).log10();
    let step = MISMATCH_BENCH[4];
    assert_eq!(reflected(3.0), 0.25);
    assert!(reflected(swr) > 0.25);
    assert_eq!(step.reflected_pct, ReflectedPct::GreaterThan(25));
    assert!(6.0 < return_loss_db(swr) && return_loss_db(swr) < return_loss_db(3.0));
    assert_eq!(step.return_loss, LossReading::LowerThanAtThree);
    assert!(mismatch_db(3.0) < mismatch_db(swr) && mismatch_db(swr) < 1.25);
    assert_eq!(step.mismatch_loss, LossReading::HigherThanAtThree);
  }

  #[test]
  fn feedline_number_localizes_decimal_separator() {
    assert_eq!(feedline_number("1.5:1", false), "1.5:1");
    assert_eq!(feedline_number("1.5:1", true), "1,5:1");
    assert_eq!(feedline_number("14.0 dB", true), "14,0 dB");
    assert_eq!(feedline_number("0.88–0.95", true), "0,88–0,95");
    assert_eq!(feedline_number("> 3:1", true), "> 3:1");
    assert_eq!(feedline_number("0 dB", true), "0 dB");
    assert_eq!(feedline_number("1:1", true), "1:1");
  }

  #[test]
  fn emphasis_parts_splits_bold_markers() {
    assert_eq!(
      emphasis_parts("惯例取**正值** RL = −20·lg|Γ|"),
      [
        ("惯例取", false),
        ("正值", true),
        (" RL = −20·lg|Γ|", false)
      ]
    );
    assert_eq!(emphasis_parts("没有标记"), [("没有标记", false)]);
    assert_eq!(emphasis_parts("未闭合 **正值"), [("未闭合 **正值", false)]);
    let text = MATCHING[6].1;
    assert!(
      emphasis_parts(text)
        .iter()
        .any(|&(part, bold)| part == "正值" && bold)
    );
  }
}
