//! 无线电传播与电离层速查：电离层分层、传播模式与关键概念。

/// 电离层各层。
pub const LAYERS: &[(&str, &str, &str)] = &[
  (
    "D 层",
    "约 60–90 km",
    "仅白天存在，强烈吸收中波与短波低频段信号，日落消失。",
  ),
  (
    "E 层",
    "约 90–150 km",
    "约 90–150 km（峰值约 110 km），可反射较低频 HF；偶发 Es 层能反射 VHF 信号。",
  ),
  ("F1 层", "约 150–200 km", "仅白天存在，夜间与 F2 层合并。"),
  (
    "F2 层",
    "约 200–400 km",
    "HF 远距离通信的主要反射层，昼夜都存在。",
  ),
];

/// 主要传播方式。
pub const PROPAGATION_MODES: &[(&str, &str)] = &[
  ("地波（表面波）", "沿地表传播，用于 LF/MF 及近距离通信。"),
  ("天波", "经电离层反射，是 HF 远距离通信的主要方式。"),
  (
    "空间波（直射 + 地面反射）",
    "视距传播，用于 VHF/UHF 及以上频段。",
  ),
  ("散射传播", "对流层/电离层散射、流星余迹等特殊方式。"),
];

/// 关键概念。
pub const CONCEPTS: &[(&str, &str)] = &[
  (
    "太阳黑子数 SSN",
    "反映太阳活动，黑子多时 HF 高波段传播条件改善。",
  ),
  ("MUF 最高可用频率", "某时刻两点间能被电离层反射的最高频率。"),
  (
    "LUF 最低可用频率",
    "受 D 层吸收与噪声限制、仍能保证接收质量的最低频率。",
  ),
  (
    "静区（跳越区）",
    "地波已衰减殆尽、天波第一跳尚未落地的环形区域。",
  ),
  (
    "临界频率 foF2",
    "垂直入射时能被 F2 层反射的最高频率；MUF = foF2 × sec(i)，是全部传播计算的基准量。",
  ),
  (
    "跳距",
    "天波第一跳落地处与发射点之间的地面距离；F2 层单跳最远约 4000 km，E 层约 2000 km。",
  ),
  ("衰落", "信号因多径干涉等因素出现的强弱起伏。"),
  (
    "极冠吸收 PCA",
    "太阳质子事件后高纬极区电离层强烈吸收，跨极 HF 路径数小时至数天中断。",
  ),
  (
    "地磁暴",
    "日冕物质抛射（CME）抵达后地磁剧烈扰动，按 NOAA G1–G5 分级；G3 以上高纬与极区 HF 严重恶化。",
  ),
  (
    "Es 突发 E 层",
    "位于 E 区高度（约 90–130 km）的、电子密度异常高的薄电离团 —— 「高」指电离强度而非高度。北半球夏季（5–8 月）为高峰，昼夜均可出现，可反常反射 50MHz 甚至 144MHz。",
  ),
];

/// 低频段（160m/80m）DX 要点。
pub const LOW_BAND_TIPS: &[&str] = &[
  "160m/80m 冬季大气噪声低，是远距离 DX 的黄金季节。",
  "灰线（日出日落）时刻是低频 DX 的最佳通联窗口。",
  "低波段受地波与电离层吸收影响大，需要好天线并耐心守听。",
  "使用窄带接收、降低本底噪声，弱信号更容易分辨。",
];

/// 呈现语义色：层色、路径色与概念分类色，只服务扫读，不表示优先级。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum PropTone {
  Red,
  Blue,
  Gold,
  Green,
  Violet,
  Accent,
}

impl PropTone {
  /// 与页面 `data-tone` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Red => "red",
      Self::Blue => "blue",
      Self::Gold => "gold",
      Self::Green => "green",
      Self::Violet => "violet",
      Self::Accent => "accent",
    }
  }
}

/// 电离层昼夜状态：只记录原文明确写出的两种，未写明的层用 `Unspecified`。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LayerState {
  DayOnly,
  DayAndNight,
  Unspecified,
}

impl LayerState {
  /// 与页面 `data-state` 一致的小写标识。
  #[must_use]
  pub const fn key(self) -> &'static str {
    match self {
      Self::DayOnly => "day",
      Self::DayAndNight => "both",
      Self::Unspecified => "none",
    }
  }

  /// 昼夜旗标文案；原文未写明时返回 `None`（界面以 `—` 占位，不推测）。
  #[must_use]
  pub const fn label(self) -> Option<&'static str> {
    match self {
      Self::DayOnly => Some("仅白天"),
      Self::DayAndNight => Some("昼夜"),
      Self::Unspecified => None,
    }
  }
}

/// 电离层某层的呈现元数据，与 [`LAYERS`] 同下标（D → E → F1 → F2）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct LayerMeta {
  /// 大号层码（`D` / `E` / `F1` / `F2`）。
  pub key: &'static str,
  /// 英文层名（各语言共用，不翻译）。
  pub en: &'static str,
  /// 昼夜状态；E 层原文未写，显示 `—`。
  pub state: LayerState,
  /// 作用旗标：只摘说明里的动词或名词。
  pub role: &'static str,
  /// 派生键：只摘说明里的词与数字。
  pub note: &'static str,
  /// 层色只用于层码、层带、旗标与路径图，不替代文字。
  pub tone: PropTone,
  /// 页头剖面仪示意条带高度（px），不是等比高度轴。
  pub band: u8,
}

/// 四层呈现元数据（`LAYERS` 下标 0–3 对应 D / E / F1 / F2）。
pub const LAYER_META: [LayerMeta; 4] = [
  LayerMeta {
    key: "D",
    en: "D LAYER",
    state: LayerState::DayOnly,
    role: "吸收",
    note: "中波 · 短波低段",
    tone: PropTone::Red,
    band: 20,
  },
  LayerMeta {
    key: "E",
    en: "E LAYER",
    state: LayerState::Unspecified,
    role: "反射低 HF",
    note: "Es → VHF",
    tone: PropTone::Blue,
    band: 26,
  },
  LayerMeta {
    key: "F1",
    en: "F1 LAYER",
    state: LayerState::DayOnly,
    role: "夜间合并",
    note: "并入 F2",
    tone: PropTone::Gold,
    band: 22,
  },
  LayerMeta {
    key: "F2",
    en: "F2 LAYER",
    state: LayerState::DayAndNight,
    role: "主力反射",
    note: "HF 远距离",
    tone: PropTone::Accent,
    band: 36,
  },
];

/// 自高到低的层下标：F2 → F1 → E → D（`LAYERS` 原序是 D → F2）。
pub const LAYER_ORDER_TOP_DOWN: [usize; 4] = [3, 2, 1, 0];

/// 传播方式的呈现元数据，与 [`PROPAGATION_MODES`] 同下标。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ModeMeta {
  /// 稳定标识，同时是路径示意图形态（`ground` / `sky` / `space` / `scatter`）。
  pub key: &'static str,
  /// 英文小标（各语言共用，不翻译）。
  pub en: &'static str,
  /// 频段旗标：只取说明原文，不是波段边界。
  pub band: &'static str,
  /// 距离旗标：只取说明原文。
  pub reach: &'static str,
  /// 形态旗标：只取名称或说明原文。
  pub scan: &'static str,
  pub tone: PropTone,
}

/// 四种传播方式的呈现元数据。
pub const MODE_META: [ModeMeta; 4] = [
  ModeMeta {
    key: "ground",
    en: "GROUND WAVE",
    band: "LF / MF",
    reach: "近距",
    scan: "沿地表",
    tone: PropTone::Green,
  },
  ModeMeta {
    key: "sky",
    en: "SKY WAVE",
    band: "HF",
    reach: "远距",
    scan: "电离层反射",
    tone: PropTone::Blue,
  },
  ModeMeta {
    key: "space",
    en: "SPACE WAVE",
    band: "VHF / UHF",
    reach: "视距",
    scan: "直射 + 地面反射",
    tone: PropTone::Gold,
  },
  ModeMeta {
    key: "scatter",
    en: "SCATTER",
    band: "特殊",
    reach: "散射",
    scan: "流星余迹",
    tone: PropTone::Violet,
  },
];

/// 关键概念的呈现元数据，与 [`CONCEPTS`] 同下标（顺序不变）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ConceptMeta {
  /// 扫读分类（太阳 / 频率 / 路径 / 扰动 / 异常），只服务扫读。
  pub category: &'static str,
  /// 术语键：只摘原文里的词、数字与符号。
  pub key: &'static str,
  pub tone: PropTone,
}

/// 十条关键概念的呈现元数据。
pub const CONCEPT_META: [ConceptMeta; 10] = [
  ConceptMeta {
    category: "太阳",
    key: "黑子多 → 高波段改善",
    tone: PropTone::Gold,
  },
  ConceptMeta {
    category: "频率",
    key: "两点间 · 最高",
    tone: PropTone::Blue,
  },
  ConceptMeta {
    category: "频率",
    key: "D 层吸收 + 噪声",
    tone: PropTone::Blue,
  },
  ConceptMeta {
    category: "路径",
    key: "地波尽 · 天波未落",
    tone: PropTone::Green,
  },
  ConceptMeta {
    category: "频率",
    key: "MUF = foF2 × sec(i)",
    tone: PropTone::Blue,
  },
  ConceptMeta {
    category: "路径",
    key: "F2 4000 km · E 2000 km",
    tone: PropTone::Green,
  },
  ConceptMeta {
    category: "路径",
    key: "多径干涉",
    tone: PropTone::Green,
  },
  ConceptMeta {
    category: "扰动",
    key: "跨极 · 数小时–数天",
    tone: PropTone::Red,
  },
  ConceptMeta {
    category: "扰动",
    key: "CME · G1–G5",
    tone: PropTone::Red,
  },
  ConceptMeta {
    category: "异常",
    key: "5–8 月 · 50/144 MHz",
    tone: PropTone::Violet,
  },
];

/// 低频段四条要点的扫读标签，与 [`LOW_BAND_TIPS`] 同下标。
pub const LOW_BAND_TIP_TAGS: [&str; 4] = ["季节", "灰线", "吸收", "窄带接收"];

/// 低频段窗口面板的四枚旗标。
pub const LOW_BAND_WINDOW_TAGS: [&str; 4] = ["冬季", "灰线", "吸收", "窄带接收"];

/// 低频段窗口面板的说明行（只摘四条要点里的词）。
pub const LOW_BAND_CAPTION: &str = "冬季 · 灰线 · 吸收 · 弱信号";

/// 四张内容表的原文条数合计（4 + 4 + 10 + 4 = 22）。
#[must_use]
pub fn text_count() -> usize {
  LAYERS.len() + PROPAGATION_MODES.len() + CONCEPTS.len() + LOW_BAND_TIPS.len()
}

/// 传播模拟里的主导传播方式。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Mode {
  /// 地波：沿地表绕射，主要见于 LF / MF。
  Ground,
  /// 天波：经电离层折射返回地面，HF 远距离通信的主力。
  Sky,
  /// 空间波：视距直传，VHF / UHF 及以上。
  Space,
}

impl Mode {
  /// 三种方式的展示顺序（低频 → 高频）。
  pub const ALL: [Self; 3] = [Self::Ground, Self::Sky, Self::Space];

  /// 稳定的 ASCII 标识（界面状态、`data-*` 属性用，不随语言变化）。
  #[must_use]
  pub const fn key(self) -> &'static str {
    match self {
      Self::Ground => "ground",
      Self::Sky => "sky",
      Self::Space => "space",
    }
  }

  /// 该方式的代表性演示频率（MHz）。
  ///
  /// 是「看一眼就知道是哪种波」的取值，不是波段边界：地波取 1.2 MHz（中波，地波
  /// 主导），天波取 12 MHz（短波），空间波取 450 MHz（UHF，接近 70cm 段）。
  /// 切换方式时把这个频率写回滑杆。
  #[must_use]
  pub const fn preset_mhz(self) -> f64 {
    match self {
      Self::Ground => 1.2,
      Self::Sky => 12.0,
      Self::Space => 450.0,
    }
  }
}

/// 模拟器频率滑杆的下限（MHz）。
pub const FREQ_MIN_MHZ: f64 = 0.1;
/// 模拟器频率滑杆的上限（MHz）。
pub const FREQ_MAX_MHZ: f64 = 10_000.0;
/// 频率滑杆的刻度数：对数刻度，0 对应 [`FREQ_MIN_MHZ`]，1000 对应 [`FREQ_MAX_MHZ`]。
pub const FREQ_INDEX_MAX: f64 = 1_000.0;
/// 发射功率下限（kW）。
pub const POWER_MIN_KW: f64 = 1.0;
/// 发射功率上限（kW）。
pub const POWER_MAX_KW: f64 = 100.0;
/// 天线高度下限（m）。
pub const HEIGHT_MIN_M: f64 = 10.0;
/// 天线高度上限（m）。
pub const HEIGHT_MAX_M: f64 = 300.0;

/// 对数频率刻度 → 物理频率（MHz）。
#[must_use]
pub fn freq_from_index(index: f64) -> f64 {
  FREQ_MIN_MHZ
    * (FREQ_MAX_MHZ / FREQ_MIN_MHZ).powf(index.clamp(0.0, FREQ_INDEX_MAX) / FREQ_INDEX_MAX)
}

/// 物理频率（MHz）→ 对数频率刻度。
#[must_use]
pub fn index_from_freq(freq_mhz: f64) -> f64 {
  let freq = freq_mhz.clamp(FREQ_MIN_MHZ, FREQ_MAX_MHZ);
  (freq / FREQ_MIN_MHZ).ln() / (FREQ_MAX_MHZ / FREQ_MIN_MHZ).ln() * FREQ_INDEX_MAX
}

/// 频率落在哪种主导传播方式：3 MHz 以下地波、30 MHz 以下天波，其余空间波。
#[must_use]
pub fn mode_for_freq(freq_mhz: f64) -> Mode {
  if freq_mhz < 3.0 {
    Mode::Ground
  } else if freq_mhz < 30.0 {
    Mode::Sky
  } else {
    Mode::Space
  }
}

/// 模拟器的一组输入。滑块给的都是原始读数，[`simulate`] 负责夹到有效范围。
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct LabParams {
  /// 频率滑杆刻度（0–1000，对数）。
  pub freq_index: f64,
  /// 发射功率（kW）。
  pub power_kw: f64,
  /// 天线高度（m）。
  pub height_m: f64,
  /// 是否夜间电离层。
  pub night: bool,
}

impl Default for LabParams {
  fn default() -> Self {
    Self {
      freq_index: index_from_freq(12.0),
      power_kw: 30.0,
      height_m: 80.0,
      night: true,
    }
  }
}

/// 模拟器的一组输出。距离与损耗都是**教学示意**，不是链路预算结论。
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct LabReading {
  /// 主导传播方式。
  pub mode: Mode,
  /// 当前频率（MHz）。
  pub freq_mhz: f64,
  /// 波长（m）。
  pub wavelength_m: f64,
  /// 示意覆盖距离（km）。
  pub coverage_km: f64,
  /// 路径损耗估算的参考距离（km）：取覆盖距离的固定比例，读数里与损耗一起显示，
  /// 否则「覆盖 3088 km、损耗 113 dB」会被读成同一距离上的两个数。
  pub reference_km: f64,
  /// 路径损耗估算（dB，自由空间公式在 [`Self::reference_km`] 处的值）。
  pub loss_db: f64,
  /// 信号质量（%，教学示意）。
  pub quality_pct: f64,
}

/// 跑一次传播模拟。
///
/// 公式只表达「频率 / 功率 / 天线高度 / 昼夜各自把结果往哪边推」，没有真实地形、
/// 电离层临界频率与设备增益 —— 首页用来让读者看懂三种传播方式的差别，不能当预测。
#[must_use]
pub fn simulate(params: LabParams) -> LabReading {
  let freq = freq_from_index(params.freq_index);
  let power = params.power_kw.clamp(POWER_MIN_KW, POWER_MAX_KW);
  let height = params.height_m.clamp(HEIGHT_MIN_M, HEIGHT_MAX_M);
  let mode = mode_for_freq(freq);

  let (coverage, quality) = match mode {
    // 低频率 / 高功率在地面上跑得更远；频率每高一点就多衰减一些。
    Mode::Ground => (
      (72.0 * power.sqrt() / freq.powf(0.22)).clamp(30.0, 1_800.0),
      (52.0 + power * 0.32 - freq * 3.0).clamp(20.0, 98.0),
    ),
    // 夜间的 F 层反射条件明显好于白天（D 层吸收消失）。
    Mode::Sky => (
      ((if params.night { 3_100.0 } else { 1_900.0 }) + power * 5.0 - (freq - 3.0) * 18.0)
        .clamp(500.0, 7_000.0),
      ((if params.night { 82.0 } else { 58.0 }) + power * 0.14 - (freq - 10.0).abs() * 0.8)
        .clamp(25.0, 98.0),
    ),
    // 视距覆盖由天线高度主导（地球曲率），功率只做轻微修正。
    Mode::Space => (
      (4.12 * (height.sqrt() + 20.0_f64.sqrt()) * (1.0 + (power + 1.0).log10() * 0.12) * 1.05)
        .clamp(10.0, 1_200.0),
      (66.0 + height * 0.08 + power * 0.12 - freq / 250.0).clamp(25.0, 98.0),
    ),
  };

  // 用覆盖距离的 28% 当参考距离：覆盖越远，路径损耗越高，读数才不会自相矛盾。
  let reference_km = (coverage * 0.28).max(1.0);
  let loss = 32.44 + 20.0 * freq.log10() + 20.0 * reference_km.log10();

  LabReading {
    mode,
    freq_mhz: freq,
    wavelength_m: 300.0 / freq,
    coverage_km: coverage,
    reference_km,
    loss_db: loss,
    quality_pct: quality,
  }
}

/// 频率的可读文本（`450 kHz` / `1.20 MHz` / `3.20 GHz`）。
///
/// 先按显示精度舍入、再决定单位：否则 `0.9996 MHz` 会显示成 `1000 kHz`、
/// `999.6 MHz` 会显示成 `1000 MHz`，而不是进位到下一档单位。
#[must_use]
pub fn format_frequency(freq_mhz: f64) -> String {
  let mut f = freq_mhz;
  if f < 1.0 {
    let khz = (f * 1_000.0).round();
    if khz < 1_000.0 {
      return format!("{khz:.0} kHz");
    }
    f = 1.0;
  }
  if f < 10.0 {
    let mhz = (f * 100.0).round() / 100.0;
    if mhz < 10.0 {
      return format!("{mhz:.2} MHz");
    }
    f = 10.0;
  }
  if f < 1_000.0 {
    let mhz = f.round();
    if mhz < 1_000.0 {
      return format!("{mhz:.0} MHz");
    }
    f = 1_000.0;
  }
  format!("{:.2} GHz", f / 1_000.0)
}

/// 距离的可读文本（整数 km）。
#[must_use]
pub fn format_distance(km: f64) -> String {
  format!("{km:.0} km")
}

/// 波长的可读文本（`2.50 m` / `25.0 m` / `3.0 km`）。与 [`format_frequency`] 同理先舍入再选单位。
#[must_use]
pub fn format_wavelength(meters: f64) -> String {
  let mut m = meters;
  if m < 10.0 {
    let r = (m * 100.0).round() / 100.0;
    if r < 10.0 {
      return format!("{r:.2} m");
    }
    m = 10.0;
  }
  if m < 1_000.0 {
    let r = (m * 10.0).round() / 10.0;
    if r < 1_000.0 {
      return format!("{r:.1} m");
    }
    m = 1_000.0;
  }
  format!("{:.1} km", m / 1_000.0)
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn propagation_data_populated() {
    assert!(!LAYERS.is_empty());
    assert!(!PROPAGATION_MODES.is_empty());
    assert!(!CONCEPTS.is_empty());
    assert!(!LOW_BAND_TIPS.is_empty());
    for &(n, r, d) in LAYERS {
      assert!(!n.is_empty() && !r.is_empty() && !d.is_empty());
    }
  }

  #[test]
  fn frequency_index_roundtrip() {
    for freq in [
      FREQ_MIN_MHZ,
      0.45,
      1.2,
      3.0,
      12.0,
      30.0,
      450.0,
      3_200.0,
      FREQ_MAX_MHZ,
    ] {
      let index = index_from_freq(freq);
      assert!(
        (0.0..=FREQ_INDEX_MAX).contains(&index),
        "{freq} MHz -> {index}"
      );
      let back = freq_from_index(index);
      assert!(
        (back - freq).abs() < freq * 1e-9,
        "{freq} MHz -> {back} MHz"
      );
    }
  }

  #[test]
  fn mode_switches_at_band_edges() {
    assert_eq!(mode_for_freq(2.999), Mode::Ground);
    assert_eq!(mode_for_freq(3.0), Mode::Sky);
    assert_eq!(mode_for_freq(29.999), Mode::Sky);
    assert_eq!(mode_for_freq(30.0), Mode::Space);
    for mode in Mode::ALL {
      assert_eq!(mode_for_freq(mode.preset_mhz()), mode);
    }
  }

  #[test]
  fn ground_wave_reaches_farther_with_power() {
    let low = simulate(LabParams {
      freq_index: index_from_freq(1.2),
      power_kw: 10.0,
      ..LabParams::default()
    });
    let high = simulate(LabParams {
      freq_index: index_from_freq(1.2),
      power_kw: 90.0,
      ..LabParams::default()
    });
    assert_eq!(low.mode, Mode::Ground);
    assert!(high.coverage_km > low.coverage_km);
    assert!(high.quality_pct > low.quality_pct);
  }

  #[test]
  fn sky_wave_is_better_at_night() {
    let day = simulate(LabParams {
      freq_index: index_from_freq(12.0),
      night: false,
      ..LabParams::default()
    });
    let night = simulate(LabParams {
      freq_index: index_from_freq(12.0),
      night: true,
      ..LabParams::default()
    });
    assert_eq!(day.mode, Mode::Sky);
    assert!(night.coverage_km > day.coverage_km);
    assert!(night.quality_pct > day.quality_pct);
  }

  #[test]
  fn space_wave_needs_antenna_height() {
    let low = simulate(LabParams {
      freq_index: index_from_freq(450.0),
      height_m: HEIGHT_MIN_M,
      ..LabParams::default()
    });
    let high = simulate(LabParams {
      freq_index: index_from_freq(450.0),
      height_m: HEIGHT_MAX_M,
      ..LabParams::default()
    });
    assert_eq!(low.mode, Mode::Space);
    assert!(high.coverage_km > low.coverage_km);
  }

  #[test]
  fn readings_stay_inside_their_ranges() {
    for freq_index in [0.0, 250.0, 500.0, 750.0, FREQ_INDEX_MAX] {
      for power_kw in [POWER_MIN_KW, POWER_MAX_KW] {
        for height_m in [HEIGHT_MIN_M, HEIGHT_MAX_M] {
          for night in [false, true] {
            let r = simulate(LabParams {
              freq_index,
              power_kw,
              height_m,
              night,
            });
            assert!(r.freq_mhz > 0.0 && r.freq_mhz.is_finite());
            assert!(r.wavelength_m > 0.0 && r.wavelength_m.is_finite());
            assert!((30.0..=7_000.0).contains(&r.coverage_km));
            assert!(
              r.reference_km >= 1.0 && r.reference_km <= r.coverage_km,
              "{:?}",
              r
            );
            assert!(r.loss_db.is_finite() && r.loss_db > 0.0);
            assert!((20.0..=98.0).contains(&r.quality_pct));
          }
        }
      }
    }
  }

  #[test]
  fn loss_is_free_space_at_the_reference_distance() {
    // 读数把参考距离与损耗一起显示（`113 dB @ 865 km`）：两者必须对得上，
    // 否则界面上的「@ 865 km」只是个装饰数字。
    let r = simulate(LabParams::default());
    let expected = 32.44 + 20.0 * r.freq_mhz.log10() + 20.0 * r.reference_km.log10();
    assert!((r.loss_db - expected).abs() < 1e-9, "{r:?}");
  }

  #[test]
  fn formatting_matches_units() {
    assert_eq!(format_frequency(0.45), "450 kHz");
    assert_eq!(format_frequency(1.2), "1.20 MHz");
    assert_eq!(format_frequency(12.0), "12 MHz");
    assert_eq!(format_frequency(450.0), "450 MHz");
    assert_eq!(format_frequency(3_200.0), "3.20 GHz");
    assert_eq!(format_distance(3_090.0), "3090 km");
    assert_eq!(format_wavelength(25.0), "25.0 m");
    assert_eq!(format_wavelength(2.5), "2.50 m");
    assert_eq!(format_wavelength(2_500.0), "2.5 km");
  }

  #[test]
  fn formatting_rounds_up_into_the_next_unit() {
    // 舍入后正好到下一档：必须进位，不能出现 `1000 kHz` / `10.00 MHz` / `1000 MHz`。
    assert_eq!(format_frequency(0.999_6), "1.00 MHz");
    assert_eq!(format_frequency(9.996), "10 MHz");
    assert_eq!(format_frequency(999.6), "1.00 GHz");
    assert_eq!(format_frequency(0.1), "100 kHz");
    assert_eq!(format_wavelength(9.996), "10.0 m");
    assert_eq!(format_wavelength(999.96), "1.0 km");
    assert_eq!(format_wavelength(3_000.0), "3.0 km");
  }

  #[test]
  fn formatting_never_shows_a_unit_overflow() {
    // 扫整条滑杆：任何刻度都不许出现 4 位整数 + 非 GHz / km 单位。
    for index in 0..=1_000 {
      let freq = freq_from_index(f64::from(index));
      let text = format_frequency(freq);
      assert!(
        !text.starts_with("1000 "),
        "index {index}: {freq} MHz -> {text}"
      );
      let wave = format_wavelength(300.0 / freq);
      assert!(!wave.starts_with("1000"), "index {index}: {wave}");
      assert!(!wave.starts_with("10.00"), "index {index}: {wave}");
    }
  }

  #[test]
  fn night_does_not_change_ground_or_space_waves() {
    for mode in [Mode::Ground, Mode::Space] {
      let base = LabParams {
        freq_index: index_from_freq(mode.preset_mhz()),
        ..LabParams::default()
      };
      let day = simulate(LabParams {
        night: false,
        ..base
      });
      let night = simulate(LabParams {
        night: true,
        ..base
      });
      assert_eq!(day, night, "{mode:?}");
    }
  }

  #[test]
  fn loss_grows_with_coverage() {
    // 损耗读数用「覆盖距离的一个比例」当参考距离：同一频率下覆盖越远损耗越高。
    let near = simulate(LabParams {
      freq_index: index_from_freq(450.0),
      height_m: HEIGHT_MIN_M,
      ..LabParams::default()
    });
    let far = simulate(LabParams {
      freq_index: index_from_freq(450.0),
      height_m: HEIGHT_MAX_M,
      ..LabParams::default()
    });
    assert!(far.coverage_km > near.coverage_km);
    assert!(far.loss_db > near.loss_db);
  }

  #[test]
  fn layer_meta_matches_layers_and_orders_top_down() {
    assert_eq!(LAYER_META.len(), LAYERS.len());
    let keys: Vec<&str> = LAYER_META.iter().map(|m| m.key).collect();
    assert_eq!(keys, ["D", "E", "F1", "F2"]);
    let tones: Vec<&str> = LAYER_META.iter().map(|m| m.tone.as_str()).collect();
    assert_eq!(tones, ["red", "blue", "gold", "accent"]);
    assert_eq!(LAYER_META[0].state, LayerState::DayOnly);
    assert_eq!(LAYER_META[1].state, LayerState::Unspecified);
    assert!(LAYER_META[1].state.label().is_none());
    assert_eq!(LAYER_META[2].state, LayerState::DayOnly);
    assert_eq!(LAYER_META[3].state, LayerState::DayAndNight);
    assert_eq!(LayerState::DayOnly.key(), "day");
    assert_eq!(LayerState::DayAndNight.key(), "both");
    assert_eq!(LayerState::Unspecified.key(), "none");
    let top_down: Vec<&str> = LAYER_ORDER_TOP_DOWN
      .iter()
      .map(|&index| LAYER_META[index].key)
      .collect();
    assert_eq!(top_down, ["F2", "F1", "E", "D"]);
    let bands: Vec<u8> = LAYER_ORDER_TOP_DOWN
      .iter()
      .map(|&index| LAYER_META[index].band)
      .collect();
    assert_eq!(bands, [36, 22, 26, 20]);
    for meta in LAYER_META {
      assert!(!meta.en.is_empty());
      assert!(!meta.role.is_empty());
      assert!(!meta.note.is_empty());
    }
  }

  #[test]
  fn layer_claims_come_from_descriptions() {
    // 旗标与派生键只是把说明里已有的词提到扫读位，不新增事实。
    let tokens: [&[&str]; 4] = [
      &["吸收", "中波", "短波", "仅白天"],
      &["反射", "HF", "Es", "VHF"],
      &["夜间", "合并", "F2", "仅白天"],
      &["HF", "远距离", "反射", "昼夜"],
    ];
    for (index, (_, _, desc)) in LAYERS.iter().enumerate() {
      for token in tokens[index] {
        assert!(
          desc.contains(token),
          "第 {} 层的说明缺少「{token}」：{desc}",
          index + 1
        );
      }
    }
    // E 层原文没有昼夜信息，所以状态留空、不推测。
    let e_desc = LAYERS[1].2;
    assert!(!e_desc.contains("仅白天") && !e_desc.contains("昼夜"));
  }

  #[test]
  fn mode_meta_flags_come_from_text() {
    assert_eq!(MODE_META.len(), PROPAGATION_MODES.len());
    let keys: Vec<&str> = MODE_META.iter().map(|m| m.key).collect();
    assert_eq!(keys, ["ground", "sky", "space", "scatter"]);
    let tones: Vec<&str> = MODE_META.iter().map(|m| m.tone.as_str()).collect();
    assert_eq!(tones, ["green", "blue", "gold", "violet"]);
    for (index, (name, desc)) in PROPAGATION_MODES.iter().enumerate() {
      let meta = MODE_META[index];
      let text = format!("{name} {desc}");
      for part in meta.band.split(" / ") {
        assert!(
          text.contains(part),
          "第 {} 种方式的频段旗标「{}」不在正文里：{text}",
          index + 1,
          meta.band
        );
      }
      assert!(
        text.contains(meta.reach),
        "第 {} 种方式的距离旗标「{}」不在正文里：{text}",
        index + 1,
        meta.reach
      );
      for part in meta.scan.split(" + ") {
        assert!(
          text.contains(part),
          "第 {} 种方式的形态旗标「{}」不在正文里：{text}",
          index + 1,
          meta.scan
        );
      }
      assert!(!meta.en.is_empty());
    }
  }

  #[test]
  fn concept_meta_is_aligned_and_scannable() {
    assert_eq!(CONCEPT_META.len(), CONCEPTS.len());
    let tones: Vec<&str> = CONCEPT_META.iter().map(|m| m.tone.as_str()).collect();
    assert_eq!(
      tones,
      [
        "gold", "blue", "blue", "green", "blue", "green", "green", "red", "red", "violet"
      ]
    );
    let categories: Vec<&str> = CONCEPT_META.iter().map(|m| m.category).collect();
    assert_eq!(
      categories,
      [
        "太阳", "频率", "频率", "路径", "频率", "路径", "路径", "扰动", "扰动", "异常"
      ]
    );
    let tokens: [&[&str]; 10] = [
      &["黑子", "高波段"],
      &["两点间", "最高"],
      &["吸收", "噪声"],
      &["地波", "天波"],
      &["MUF = foF2 × sec(i)"],
      &["F2", "4000 km", "E 层", "2000 km"],
      &["多径干涉"],
      &["跨极", "数小时", "数天"],
      &["CME", "G1–G5"],
      &["5–8 月", "50", "144"],
    ];
    for (index, (_, desc)) in CONCEPTS.iter().enumerate() {
      for token in tokens[index] {
        assert!(
          desc.contains(token),
          "第 {} 条概念缺少「{token}」：{desc}",
          index + 1
        );
      }
      assert!(!CONCEPT_META[index].key.is_empty());
    }
  }

  #[test]
  fn low_band_tags_and_counts_derive() {
    assert_eq!(LOW_BAND_TIP_TAGS.len(), LOW_BAND_TIPS.len());
    assert_eq!(LOW_BAND_WINDOW_TAGS.len(), LOW_BAND_TIPS.len());
    for (index, &tag) in LOW_BAND_TIP_TAGS.iter().enumerate() {
      assert!(
        LOW_BAND_TIPS[index].contains(tag),
        "第 {} 条要点缺少标签「{tag}」",
        index + 1
      );
    }
    let window_claims = [("冬季", 0), ("灰线", 1), ("吸收", 2), ("窄带接收", 3)];
    for (tag, tip) in LOW_BAND_WINDOW_TAGS.iter().zip(window_claims) {
      assert_eq!(*tag, tip.0);
      assert!(LOW_BAND_TIPS[tip.1].contains(tag));
    }
    for (token, tip) in ["冬季", "灰线", "吸收", "弱信号"].iter().zip(LOW_BAND_TIPS) {
      assert!(
        LOW_BAND_CAPTION.contains(token) && tip.contains(token),
        "说明行里的「{token}」应取自要点"
      );
    }
    assert_eq!(LAYERS.len(), 4);
    assert_eq!(PROPAGATION_MODES.len(), 4);
    assert_eq!(CONCEPTS.len(), 10);
    assert_eq!(LOW_BAND_TIPS.len(), 4);
    assert_eq!(text_count(), 22);
  }
}
