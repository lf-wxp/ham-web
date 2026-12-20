//! 数字信号处理基础：采样、量化、FFT、滤波与抽取/内插——
//! 理解 SDR、频谱显示与数字解调绕不开的底层。

pub mod glyph;

/// 核心概念。
pub const DSP_CONCEPTS: &[(&str, &str)] = &[
  (
    "采样 Sampling",
    "按固定时间间隔把连续信号变成离散序列，间隔的倒数即采样率 fs。",
  ),
  (
    "奈奎斯特定理",
    "无失真采样要求 fs > 2 · fmax（fmax 为信号最高频率），否则发生混叠。",
  ),
  (
    "混叠 Aliasing",
    "高于 fs/2 的频率被折回低频，形成无法与真实信号区分的假信号；采样前必须加抗混叠低通。",
  ),
  (
    "量化 Quantization",
    "把连续幅度离散为有限电平，位数 N 决定量化噪声与动态范围。",
  ),
  (
    "FFT",
    "快速傅里叶变换，把时域样本转到频域，是频谱 / 瀑布图的核心。",
  ),
  (
    "窗函数 Window",
    "对有限长样本加权以抑制频谱泄漏；窗越平滑旁瓣越低，但主瓣越宽。",
  ),
  (
    "卷积 / 相关",
    "卷积描述系统对输入的响应；相关用于同步、测距与信噪比估计。",
  ),
  (
    "抽取 / 内插",
    "抽取降低采样率（须先抗混叠滤波），内插提高采样率（须后置平滑滤波）。",
  ),
  (
    "DDC / DUC",
    "数字下变频 / 上变频：混频到基带并抽取（DDC），或内插并混频到射频（DUC），是 SDR 的核心。",
  ),
  (
    "AGC",
    "自动增益控制，用可变增益把信号幅度维持在 ADC 的有效动态范围内。",
  ),
];

/// 采样与量化（名称 / 公式或取值 / 说明）。
pub const DSP_FORMULAS: &[(&str, &str, &str)] = &[
  (
    "采样定理",
    "fs > 2 · fmax",
    "否则混叠；工程上常取 2.5–5 倍并配抗混叠滤波器。",
  ),
  (
    "FFT 频率分辨率",
    "Δf = fs / N",
    "N 为 FFT 点数；点越多分辨率越高，但时间窗越长。",
  ),
  (
    "量化信噪比",
    "SNR ≈ 6.02 · N + 1.76 dB",
    "满量程正弦的理论量化 SNR，N 为 ADC 位数。",
  ),
  (
    "动态范围",
    "DR ≈ 6.02 · N + 1.76 dB",
    "可分辨的最大与最小信号之比，与位数直接相关。",
  ),
  (
    "过采样处理增益",
    "G = 10 · log₁₀(fs / (2B))",
    "过采样配合数字滤波带来的等效信噪比提升。",
  ),
];

/// 常用窗函数（窗 / 主瓣宽（bin）/ 最高旁瓣）。
pub const WINDOW_TABLE: &[(&str, &str, &str)] = &[
  (
    "矩形窗",
    "最窄（约 1）",
    "约 -13 dB，旁瓣最高，适合瞬态或整周期信号。",
  ),
  ("Hann", "约 2", "约 -31 dB，通用频谱分析首选。"),
  ("Hamming", "约 2", "约 -43 dB，旁瓣进一步压低。"),
  ("Blackman", "约 3", "约 -58 dB，适合大动态范围测量。"),
  ("Flat-top", "很宽", "幅度读数最准，适合精确测幅。"),
];

/// FIR 与 IIR 滤波器。
pub const FILTER_TYPES: &[(&str, &str, &str)] = &[
  (
    "FIR 有限冲激响应",
    "输出只依赖有限个历史输入",
    "可做严格线性相位（波形不畸变）、天然稳定；阶数高、运算量大。",
  ),
  (
    "IIR 无限冲激响应",
    "含反馈，输出也依赖历史输出",
    "同指标下阶数远低于 FIR、效率高；相位非线性，需注意稳定性。",
  ),
  (
    "匹配滤波器",
    "与已知符号波形做相关",
    "加性高斯白噪声下输出信噪比最大，是数字解调的最优前端。",
  ),
  (
    "抗混叠 / 重建滤波",
    "采样前低通 / DAC 后低通",
    "抑制混叠与镜像，是 ADC/DAC 与 DDC/DUC 的必备环节。",
  ),
];

/// 典型 SDR 接收链。
pub const DSP_STEPS: &[(&str, &str)] = &[
  ("天线 → 低噪放大", "微弱射频信号先放大，尽量少引入噪声。"),
  ("混频 / 下变频", "把目标频段搬到中频或基带（模拟或数字）。"),
  ("ADC 采样", "满足奈奎斯特定理，位数决定动态范围。"),
  ("DDC 数字下变频", "数字混频到基带 + 抽取，降低数据率。"),
  (
    "数字滤波与解调",
    "用 FIR/IIR 选频，再做 AM / FM / SSB / 数字解调。",
  ),
  ("输出", "音频经 DAC 播放，或数据交上层协议处理。"),
];

/// 要点。
pub const DSP_TIPS: &[&str] = &[
  "看不见的混叠：采样率不足时高频信号会「伪装」成低频，频谱与瀑布图上都是假象，采样前必须抗混叠滤波。",
  "位数即动态范围：8 位 ADC 理论动态范围约 50 dB、12 位约 74 dB、16 位约 98 dB——弱信号能否被看见取决于它。",
  "加窗是频谱分析的默认动作：不加窗（矩形窗）旁瓣高，会掩盖邻近的小信号。",
  "数字滤波比模拟滤波更灵活：可做到近乎理想的矩形系数与严格线性相位，这正是 SDR 的优势。",
  "抽取前不滤波 = 制造混叠：DDC 里降低采样率之前必须先低通。",
];

/// 核心概念按信号形态分成的四个站（顺序与设计板一致）。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum DspStation {
  Discretize,
  Spectrum,
  Operations,
  System,
}

impl DspStation {
  /// 显示顺序：离散化 → 频域 → 运算 → 系统。
  pub const ALL: [Self; 4] = [
    Self::Discretize,
    Self::Spectrum,
    Self::Operations,
    Self::System,
  ];

  /// 与页面 `data-station` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Discretize => "discretize",
      Self::Spectrum => "spectrum",
      Self::Operations => "operations",
      Self::System => "system",
    }
  }

  /// 该站覆盖的 [`DSP_CONCEPTS`] 行下标（站内保持原文顺序）。
  #[must_use]
  pub const fn concept_indices(self) -> &'static [usize] {
    match self {
      Self::Discretize => &[0, 1, 2, 3],
      Self::Spectrum => &[4, 5],
      Self::Operations => &[6, 7],
      Self::System => &[8, 9],
    }
  }
}

/// 公式行的方向小图（与 [`DSP_FORMULAS`] 一一对应）。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum FormulaViz {
  Guard,
  Bins,
  Snr,
  Dr,
  Gain,
}

impl FormulaViz {
  /// 与设计板 `data-viz` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Guard => "guard",
      Self::Bins => "bins",
      Self::Snr => "snr",
      Self::Dr => "dr",
      Self::Gain => "gain",
    }
  }

  /// 小图右下角的等宽读数标签。
  #[must_use]
  pub const fn tag(self) -> &'static str {
    match self {
      Self::Guard => "NYQUIST",
      Self::Bins => "BINS",
      Self::Snr => "SNR",
      Self::Dr => "DR",
      Self::Gain => "GAIN",
    }
  }

  /// 量化信噪比与动态范围只是同一个式子的两种读法（行标题旁标「同式」）。
  #[must_use]
  pub const fn shares_formula(self) -> bool {
    matches!(self, Self::Snr | Self::Dr)
  }
}

/// 与 [`DSP_FORMULAS`] 同序的公式小图。
pub const FORMULA_VIZ: [FormulaViz; DSP_FORMULAS.len()] = [
  FormulaViz::Guard,
  FormulaViz::Bins,
  FormulaViz::Snr,
  FormulaViz::Dr,
  FormulaViz::Gain,
];

/// 位数阶梯的一阶：位数与约值动态范围（读数来自 [`DSP_TIPS`] 第 2 条）。
pub struct BitStep {
  pub bits: u8,
  pub db: u8,
}

/// 8 / 12 / 16 位与约 50 / 74 / 98 dB。
pub const BITS_LADDER: [BitStep; 3] = [
  BitStep { bits: 8, db: 50 },
  BitStep { bits: 12, db: 74 },
  BitStep { bits: 16, db: 98 },
];

/// 柱长按阶梯里最大的约值等比示意：以最大读数为 100%。
#[must_use]
pub fn bit_bar_pct(db: u8) -> f64 {
  let max = BITS_LADDER.iter().map(|step| step.db).max().unwrap_or(1);
  f64::from(db) / f64::from(max) * 100.0
}

/// 窗形（与 [`WINDOW_TABLE`] 同序）。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum WindowKind {
  Rect,
  Hann,
  Hamming,
  Blackman,
  Flattop,
}

impl WindowKind {
  /// 显示顺序：矩形窗 → Hann → Hamming → Blackman → Flat-top。
  pub const ALL: [Self; WINDOW_TABLE.len()] = [
    Self::Rect,
    Self::Hann,
    Self::Hamming,
    Self::Blackman,
    Self::Flattop,
  ];

  /// 与设计板 `data-window` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Rect => "rect",
      Self::Hann => "hann",
      Self::Hamming => "hamming",
      Self::Blackman => "blackman",
      Self::Flattop => "flattop",
    }
  }

  /// 主瓣宽示意格数：Flat-top 原文只写「很宽」，按 4 格 + 虚线收尾。
  #[must_use]
  pub const fn lobe_cells(self) -> u8 {
    match self {
      Self::Rect => 1,
      Self::Hann | Self::Hamming => 2,
      Self::Blackman => 3,
      Self::Flattop => 4,
    }
  }

  /// 最高旁瓣约值（dB）；Flat-top 原文未给旁瓣值，返回 `None`。
  #[must_use]
  pub const fn side_db(self) -> Option<i8> {
    match self {
      Self::Rect => Some(-13),
      Self::Hann => Some(-31),
      Self::Hamming => Some(-43),
      Self::Blackman => Some(-58),
      Self::Flattop => None,
    }
  }
}

/// 与 [`WINDOW_TABLE`] 同序的窗形。
pub const WINDOW_KINDS: [WindowKind; WINDOW_TABLE.len()] = WindowKind::ALL;

/// 旁瓣刻度尺（0 → −60 dB）上的位置百分比。
#[must_use]
pub fn side_meter_left_pct(side_db: i8) -> f64 {
  (60.0 + f64::from(side_db)) / 60.0 * 100.0
}

/// 滤波器分组：通用（FIR / IIR）与专用（匹配 / 抗混叠·重建）。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum FilterGroup {
  General,
  Special,
}

impl FilterGroup {
  /// 显示顺序：通用 → 专用。
  pub const ALL: [Self; 2] = [Self::General, Self::Special];

  /// 与页面 `data-group` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::General => "general",
      Self::Special => "special",
    }
  }

  /// 该组在 [`FILTER_TYPES`] 中的行下标。
  #[must_use]
  pub const fn rows(self) -> &'static [usize] {
    match self {
      Self::General => &[0, 1],
      Self::Special => &[2, 3],
    }
  }
}

/// 滤波器卡的示意图形，与 [`FILTER_TYPES`] 一一对应。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum FilterGlyph {
  Linear,
  Nonlinear,
  Matched,
  Antialias,
}

impl FilterGlyph {
  /// 与设计板 `data-kind` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Linear => "linear",
      Self::Nonlinear => "nonlinear",
      Self::Matched => "matched",
      Self::Antialias => "antialias",
    }
  }
}

/// 与 [`FILTER_TYPES`] 同序的示意图形。
pub const FILTER_GLYPHS: [FilterGlyph; FILTER_TYPES.len()] = [
  FilterGlyph::Linear,
  FilterGlyph::Nonlinear,
  FilterGlyph::Matched,
  FilterGlyph::Antialias,
];

/// 链路交叉引用的目标类别。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum StepRefKind {
  ConceptRange,
  Formula,
  Concept,
  FilterRange,
}

/// 一条链路交叉引用：目标类别与起止下标（含端点，单个条目时两端相等）。
#[derive(Clone, Copy, Debug)]
pub struct StepRef {
  pub kind: StepRefKind,
  pub first: usize,
  pub last: usize,
}

/// 六步接收链的交叉引用（只指向本页条目，不新增事实）。
pub const STEP_REFS: [&[StepRef]; DSP_STEPS.len()] = [
  &[],
  &[],
  &[
    StepRef {
      kind: StepRefKind::ConceptRange,
      first: 0,
      last: 3,
    },
    StepRef {
      kind: StepRefKind::Formula,
      first: 0,
      last: 0,
    },
  ],
  &[
    StepRef {
      kind: StepRefKind::Concept,
      first: 2,
      last: 2,
    },
    StepRef {
      kind: StepRefKind::Concept,
      first: 7,
      last: 7,
    },
    StepRef {
      kind: StepRefKind::Concept,
      first: 8,
      last: 8,
    },
  ],
  &[StepRef {
    kind: StepRefKind::FilterRange,
    first: 0,
    last: 2,
  }],
  &[],
];

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn dsp_data_populated() {
    assert!(DSP_CONCEPTS.len() >= 8);
    assert!(DSP_FORMULAS.len() >= 4);
    assert!(WINDOW_TABLE.len() >= 4);
    assert!(FILTER_TYPES.len() >= 4);
    assert!(DSP_STEPS.len() >= 5);
    assert!(!DSP_TIPS.is_empty());
    // 奈奎斯特与 6.02N 量化公式应存在。
    assert!(DSP_FORMULAS.iter().any(|(_, f, _)| f.contains("2 · fmax")));
    assert!(DSP_FORMULAS.iter().any(|(_, f, _)| f.contains("6.02")));
  }

  #[test]
  fn stations_cover_every_concept_once_in_order() {
    let indices: Vec<usize> = DspStation::ALL
      .into_iter()
      .flat_map(|station| station.concept_indices().iter().copied())
      .collect();
    assert_eq!(indices, (0..DSP_CONCEPTS.len()).collect::<Vec<_>>());
    assert_eq!(
      DspStation::ALL.each_ref().map(|s| s.as_str()),
      ["discretize", "spectrum", "operations", "system"]
    );
    assert_eq!(
      DspStation::ALL
        .each_ref()
        .map(|s| s.concept_indices().len()),
      [4, 2, 2, 2]
    );
  }

  #[test]
  fn formula_viz_and_shared_formula_follow_the_table() {
    assert_eq!(FORMULA_VIZ.len(), DSP_FORMULAS.len());
    assert_eq!(
      FORMULA_VIZ.each_ref().map(|viz| viz.as_str()),
      ["guard", "bins", "snr", "dr", "gain"]
    );
    assert_eq!(
      FORMULA_VIZ.each_ref().map(|viz| viz.tag()),
      ["NYQUIST", "BINS", "SNR", "DR", "GAIN"]
    );
    assert_eq!(
      FORMULA_VIZ.each_ref().map(|viz| viz.shares_formula()),
      [false, false, true, true, false]
    );
    // 量化信噪比与动态范围共用同一个右端表达式。
    assert!(DSP_FORMULAS[2].1.ends_with("6.02 · N + 1.76 dB"));
    assert!(DSP_FORMULAS[3].1.ends_with("6.02 · N + 1.76 dB"));
  }

  #[test]
  fn bits_ladder_reads_from_tip_two() {
    let tip = DSP_TIPS[1].replace(" ADC 理论动态范围", "");
    let readings = BITS_LADDER
      .map(|step| format!("{} 位约 {} dB", step.bits, step.db))
      .join("、");
    assert!(tip.contains(&readings), "要点 02 应按顺序给出 {readings}");
    assert_eq!(
      BITS_LADDER
        .each_ref()
        .map(|step| format!("{:.1}", bit_bar_pct(step.db))),
      ["51.0", "75.5", "100.0"]
    );
  }

  #[test]
  fn window_kinds_match_the_window_table() {
    assert_eq!(WINDOW_KINDS.len(), WINDOW_TABLE.len());
    assert_eq!(
      WINDOW_KINDS.each_ref().map(|w| w.as_str()),
      ["rect", "hann", "hamming", "blackman", "flattop"]
    );
    assert_eq!(
      WINDOW_KINDS.each_ref().map(|w| w.lobe_cells()),
      [1, 2, 2, 3, 4]
    );
    assert_eq!(
      WINDOW_KINDS.each_ref().map(|w| w.side_db()),
      [Some(-13), Some(-31), Some(-43), Some(-58), None]
    );
    for (index, kind) in WINDOW_KINDS.iter().enumerate() {
      let (_, lobe, desc) = WINDOW_TABLE[index];
      match kind.side_db() {
        Some(side) => {
          assert!(
            desc.contains(&format!("约 {side} dB")),
            "行 {index} 旁瓣值应对得上原文"
          );
        }
        None => assert!(!desc.contains(" dB"), "Flat-top 原文未给旁瓣值"),
      }
      if *kind == WindowKind::Flattop {
        assert_eq!(lobe, "很宽");
      } else {
        assert!(
          lobe.contains(&format!("约 {}", kind.lobe_cells())),
          "行 {index} 主瓣格数应来自原文"
        );
      }
    }
    assert_eq!(format!("{:.1}", side_meter_left_pct(-13)), "78.3");
    assert_eq!(format!("{:.1}", side_meter_left_pct(-31)), "48.3");
    assert_eq!(format!("{:.1}", side_meter_left_pct(-43)), "28.3");
    assert_eq!(format!("{:.1}", side_meter_left_pct(-58)), "3.3");
  }

  #[test]
  fn filter_groups_and_glyphs_align_with_the_table() {
    assert_eq!(FilterGroup::ALL.map(|group| group.rows().len()), [2, 2]);
    assert_eq!(FILTER_GLYPHS.len(), FILTER_TYPES.len());
    let rows: Vec<usize> = FilterGroup::ALL
      .into_iter()
      .flat_map(|group| group.rows().iter().copied())
      .collect();
    assert_eq!(rows, (0..FILTER_TYPES.len()).collect::<Vec<_>>());
    assert_eq!(
      FilterGroup::ALL.each_ref().map(|g| g.as_str()),
      ["general", "special"]
    );
    assert_eq!(
      FILTER_GLYPHS.each_ref().map(|g| g.as_str()),
      ["linear", "nonlinear", "matched", "antialias"]
    );
  }

  #[test]
  fn step_refs_point_only_within_the_page() {
    assert_eq!(STEP_REFS.len(), DSP_STEPS.len());
    for refs in STEP_REFS {
      for step_ref in refs {
        assert!(step_ref.first <= step_ref.last, "引用起止顺序");
        let limit = match step_ref.kind {
          StepRefKind::ConceptRange | StepRefKind::Concept => DSP_CONCEPTS.len(),
          StepRefKind::Formula => DSP_FORMULAS.len(),
          StepRefKind::FilterRange => FILTER_TYPES.len(),
        };
        assert!(
          step_ref.last < limit,
          "引用越界：{}..={}",
          step_ref.first,
          step_ref.last
        );
      }
    }
    assert!(STEP_REFS[0].is_empty() && STEP_REFS[1].is_empty());
    assert_eq!(STEP_REFS[2].len(), 2);
    assert_eq!((STEP_REFS[2][0].first, STEP_REFS[2][0].last), (0, 3));
    assert_eq!((STEP_REFS[2][1].first, STEP_REFS[2][1].last), (0, 0));
    assert_eq!(
      STEP_REFS[3].iter().map(|r| r.first).collect::<Vec<_>>(),
      vec![2, 7, 8]
    );
    assert_eq!((STEP_REFS[4][0].first, STEP_REFS[4][0].last), (0, 2));
    assert!(STEP_REFS[5].is_empty());
  }
}
