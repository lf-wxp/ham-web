//! 极光通信（Aurora Propagation）：高纬地区利用极光区电离增强完成 VHF/UHF 通联。

/// 核心概念。
pub const AURORA_CONCEPTS: &[(&str, &str)] = &[
  (
    "极光传播",
    "太阳带电粒子沿地磁线注入极区高层大气，形成不规则电离体，可反射 VHF/UHF 电波。",
  ),
  (
    "极光椭圆",
    "极光活动集中在地磁纬度约 65°～70° 的环带；强地磁暴时环带向低纬扩展，中纬度也可能开通。",
  ),
  (
    "Kp 指数",
    "全球地磁活动指数（0～9），Kp ≥ 5 即地磁暴。数值越大，极光区越靠南、传播越强。",
  ),
  (
    "音色特征",
    "极光反射伴随强烈多径起伏，CW 听起来沙哑颤动、语音近似「低语」，是典型识别特征。",
  ),
  (
    "适用波段",
    "以 6m（50 MHz）与 2m（144 MHz）为主，70cm 偶有开通，更高频段极少见。",
  ),
  (
    "天线与极化",
    "天线需指向极光区（高纬的北 / 南方天空）。反射会使极化失真、去极化并快速起伏；实际以水平极化八木指向极区最常用，圆极化可减轻极化失配但并非公认「占优」——144MHz 上法拉第旋转量 ∝f⁻²，量值很小。",
  ),
];

/// 常用波段（波段，频率，说明）。
pub const AURORA_BANDS: &[(&str, &str, &str)] = &[
  (
    "6m",
    "50 MHz",
    "极光通联最常用的波段，单次开通可达上千公里。",
  ),
  ("2m", "144 MHz", "次常用波段，信号较弱但同样可行。"),
  ("70cm", "432 MHz", "仅在强地磁暴时偶尔开通，属进阶尝试。"),
  ("1.25m", "222 MHz", "北美等地区可用，开通条件与 2m 相近。"),
];

/// 预测与监测（指标，含义）。
pub const AURORA_FORECAST: &[(&str, &str)] = &[
  (
    "Kp 指数",
    "NOAA SWPC 每 3 小时发布；Kp ≥ 5 时高纬地区极光传播概率明显上升。",
  ),
  (
    "太阳风速度",
    "持续高于约 500 km/s 时地磁扰动增强，是极光活动的上游驱动。",
  ),
  (
    "Bz（行星际磁场分量）",
    "南向（负值）且持续时能量更易注入极区，是极光活动的关键先兆。",
  ),
  (
    "极光预报",
    "NOAA 极光预报给出可见范围与概率，可作为判断开通时间与纬度的粗略参考。",
  ),
];

/// 操作要点。
pub const AURORA_TIPS: &[&str] = &[
  "盯住 Kp 与太阳风参数：地磁暴刚起、Kp 由 4 升到 5～7 时，往往是开通最猛的时段。",
  "优先用 6m 配合 CW 或数字模式（MSK144 / FT8）尝试，极光信号起伏快，短促交换更可靠。",
  "天线指向极光区，尽量使用圆极化或将水平天线转到最佳方位；极光会让极化面不断旋转。",
  "沙哑、颤动的音色属正常现象，不要误判为设备或馈线故障。",
  "信号含混时收窄带宽、放慢语音或改用 CW，可显著提高抄收率。",
];

/// 波段台与判据卡共用的语义色：只做辅助，不单独承载语义。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AuTone {
  Accent,
  Blue,
  Gold,
  Neutral,
}

impl AuTone {
  /// 与页面 `data-tone` 一致的小写标识；中性不带属性，沿用默认灰。
  #[must_use]
  pub const fn as_str(self) -> Option<&'static str> {
    match self {
      Self::Accent => Some("accent"),
      Self::Blue => Some("blue"),
      Self::Gold => Some("gold"),
      Self::Neutral => None,
    }
  }
}

/// 概念卡呈现元数据，与 [`AURORA_CONCEPTS`] 同下标（源顺序即展示顺序）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AuConceptMeta {
  /// 展示编码（`01`–`06`），只标展示顺序。
  pub no: &'static str,
  /// 英文名，只做扫读（各语言共用，不翻译）。
  pub en: &'static str,
  /// 读法键标签：只摘原文里的词。
  pub read_label: &'static str,
  /// 读法键读数：只摘原文里的词与数字。
  pub read: &'static str,
}

/// 六条概念的呈现元数据：机制 → 环带 → 阈值 → 音色 → 波段 → 天线。
pub const AU_CONCEPT_META: [AuConceptMeta; 6] = [
  AuConceptMeta {
    no: "01",
    en: "AURORAL PROPAGATION",
    read_label: "机制",
    read: "VHF / UHF",
  },
  AuConceptMeta {
    no: "02",
    en: "AURORAL OVAL",
    read_label: "环带",
    read: "65°–70°",
  },
  AuConceptMeta {
    no: "03",
    en: "KP INDEX",
    read_label: "阈值",
    read: "Kp ≥ 5",
  },
  AuConceptMeta {
    no: "04",
    en: "SIGNATURE",
    read_label: "音色",
    read: "沙哑 · 低语",
  },
  AuConceptMeta {
    no: "05",
    en: "BANDS",
    read_label: "主用",
    read: "50 / 144 MHz",
  },
  AuConceptMeta {
    no: "06",
    en: "ANTENNA & POLARISATION",
    read_label: "指向",
    read: "极区 · 水平八木",
  },
];

/// 波段台呈现元数据，与 [`AURORA_BANDS`] 同下标（源顺序即展示顺序）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AuBandMeta {
  /// 展示编码（`01`–`04`）。
  pub no: &'static str,
  /// 角色旗标：只摘说明里的词，不构成推荐排序。
  pub role: &'static str,
  /// 左侧竖轨与角色 chip 的语义色。
  pub tone: AuTone,
}

/// 四个波段的角色与语义色：6m 橙 / 2m 蓝 / 70cm 金 / 1.25m 中性。
pub const AU_BAND_META: [AuBandMeta; 4] = [
  AuBandMeta {
    no: "01",
    role: "最常用",
    tone: AuTone::Accent,
  },
  AuBandMeta {
    no: "02",
    role: "次常用",
    tone: AuTone::Blue,
  },
  AuBandMeta {
    no: "03",
    role: "强暴偶开",
    tone: AuTone::Gold,
  },
  AuBandMeta {
    no: "04",
    role: "北美可用",
    tone: AuTone::Neutral,
  },
];

/// 判据卡呈现元数据，与 [`AURORA_FORECAST`] 同下标（源顺序即展示顺序）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AuForecastMeta {
  /// 展示编码（`01`–`04`）。
  pub no: &'static str,
  /// 首行读数：只摘原文阈值与短语。
  pub read: &'static str,
  /// 读数后面的单位 / 指标短码（空串表示不显示）。
  pub read_unit: &'static str,
  /// 右上提示词：只摘原文里的短语。
  pub cue: &'static str,
  /// 判读链节点用的短名（Bz 去掉括号说明）。
  pub chain_name: &'static str,
  /// 卡片顶线与读数的语义色。
  pub tone: AuTone,
}

/// 四条监测指标的判据元数据：Kp 金 / 太阳风蓝 / Bz 蓝 / 极光预报中性。
pub const AU_FORECAST_META: [AuForecastMeta; 4] = [
  AuForecastMeta {
    no: "01",
    read: "≥ 5",
    read_unit: "Kp",
    cue: "每 3 小时",
    chain_name: "Kp 指数",
    tone: AuTone::Gold,
  },
  AuForecastMeta {
    no: "02",
    read: "> 500",
    read_unit: "km/s",
    cue: "上游驱动",
    chain_name: "太阳风速度",
    tone: AuTone::Blue,
  },
  AuForecastMeta {
    no: "03",
    read: "南向 −",
    read_unit: "Bz",
    cue: "关键先兆",
    chain_name: "Bz",
    tone: AuTone::Blue,
  },
  AuForecastMeta {
    no: "04",
    read: "范围 · 概率",
    read_unit: "",
    cue: "粗略参考",
    chain_name: "极光预报",
    tone: AuTone::Neutral,
  },
];

/// 判读链节点：按原文的上下游关系排列，只服务扫读，不是预报模型。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AuChainNode {
  /// 在 [`AURORA_FORECAST`] 与 [`AU_FORECAST_META`] 里的下标。
  pub index: usize,
  /// 节点角色：上游驱动 / 关键先兆 / 地磁暴判据 / 范围 · 概率。
  pub role: &'static str,
}

/// 判读链顺序：太阳风速度 → Bz → Kp 指数 → 极光预报。
pub const AU_CHAIN: [AuChainNode; 4] = [
  AuChainNode {
    index: 1,
    role: "上游驱动",
  },
  AuChainNode {
    index: 2,
    role: "关键先兆",
  },
  AuChainNode {
    index: 0,
    role: "地磁暴判据",
  },
  AuChainNode {
    index: 3,
    role: "范围 · 概率",
  },
];

/// 操作要点呈现元数据，与 [`AURORA_TIPS`] 同下标。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AuTipMeta {
  /// 展示编码（`01`–`05`）。
  pub no: &'static str,
  /// 行内标签（时机 / 模式 / 指向 / 音色 / 抄收），只用于扫读。
  pub tag: &'static str,
}

/// 五条操作要点的行内标签：按正文语义提炼，不新增步骤。
pub const AU_TIP_META: [AuTipMeta; 5] = [
  AuTipMeta {
    no: "01",
    tag: "时机",
  },
  AuTipMeta {
    no: "02",
    tag: "模式",
  },
  AuTipMeta {
    no: "03",
    tag: "指向",
  },
  AuTipMeta {
    no: "04",
    tag: "音色",
  },
  AuTipMeta {
    no: "05",
    tag: "抄收",
  },
];

/// 窄屏三段尺的三个读数：地磁纬度环带 / 地磁暴阈值 / 主用频段（摘自概念原文）。
pub const AU_LITE_READS: [&str; 3] = ["65°–70°", "Kp ≥ 5", "50 / 144"];

/// 单条频率读数（`50 MHz`）的首个词解析为整数 MHz；缺词或越界时为 `None`。
fn freq_mhz(freq: &str) -> Option<u16> {
  freq.split_whitespace().next()?.parse().ok()
}

/// 常用波段的频率跨度（MHz）：取 [`AURORA_BANDS`] 频率读数的最小与最大值；
/// 空表或任一读数无法解析时返回 `None`，不把错误读数静默当成 0。
#[must_use]
pub fn band_span() -> Option<(u16, u16)> {
  let mut lo = u16::MAX;
  let mut hi = 0u16;
  for (_, freq, _) in AURORA_BANDS {
    let mhz = freq_mhz(freq)?;
    lo = lo.min(mhz);
    hi = hi.max(mhz);
  }
  (lo <= hi).then_some((lo, hi))
}

/// 六条概念 × 2 字段 + 四个波段 × 3 字段 + 四条监测 × 2 字段 + 五条要点 = 37 段原文。
#[must_use]
pub fn text_count() -> usize {
  AURORA_CONCEPTS.len() * 2 + AURORA_BANDS.len() * 3 + AURORA_FORECAST.len() * 2 + AURORA_TIPS.len()
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn aurora_data_populated() {
    assert!(AURORA_CONCEPTS.len() >= 4);
    assert!(AURORA_BANDS.len() >= 3);
    assert!(AURORA_FORECAST.len() >= 3);
    assert!(!AURORA_TIPS.is_empty());
    for (name, desc) in AURORA_CONCEPTS.iter().chain(AURORA_FORECAST) {
      assert!(!name.is_empty());
      assert!(!desc.is_empty());
    }
    for (band, freq, desc) in AURORA_BANDS {
      assert!(!band.is_empty());
      assert!(!freq.is_empty());
      assert!(!desc.is_empty());
    }
  }

  #[test]
  fn meta_arrays_match_source_rows() {
    assert_eq!(AU_CONCEPT_META.len(), AURORA_CONCEPTS.len());
    assert_eq!(AU_BAND_META.len(), AURORA_BANDS.len());
    assert_eq!(AU_FORECAST_META.len(), AURORA_FORECAST.len());
    assert_eq!(AU_TIP_META.len(), AURORA_TIPS.len());
    for (index, meta) in AU_CONCEPT_META.iter().enumerate() {
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert!(!meta.en.is_empty());
      assert!(!meta.read_label.is_empty());
      assert!(!meta.read.is_empty());
    }
    for (index, meta) in AU_BAND_META.iter().enumerate() {
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert!(!meta.role.is_empty());
    }
    for (index, meta) in AU_FORECAST_META.iter().enumerate() {
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert!(!meta.read.is_empty());
      assert!(!meta.cue.is_empty());
      assert!(!meta.chain_name.is_empty());
    }
    for (index, meta) in AU_TIP_META.iter().enumerate() {
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert!(!meta.tag.is_empty());
    }
  }

  #[test]
  fn read_keys_and_roles_come_from_source_text() {
    let concept = |index: usize| AURORA_CONCEPTS[index].1;
    assert!(concept(0).contains("VHF/UHF"));
    assert!(concept(1).contains("65°～70°"));
    assert!(concept(2).contains(AU_CONCEPT_META[2].read));
    assert!(concept(3).contains("沙哑") && concept(3).contains("低语"));
    assert!(concept(4).contains("50 MHz") && concept(4).contains("144 MHz"));
    assert!(concept(5).contains("水平极化八木"));

    for (index, meta) in AU_BAND_META.iter().enumerate() {
      let note = AURORA_BANDS[index].2;
      assert!(
        meta.role.chars().all(|c| note.contains(c)),
        "{} 的角色词应取自说明：{}",
        meta.no,
        note
      );
    }

    let forecast = |index: usize| AURORA_FORECAST[index].1;
    assert!(forecast(0).contains("每 3 小时") && forecast(0).contains("Kp ≥ 5"));
    assert!(forecast(1).contains("500 km/s") && forecast(1).contains("上游驱动"));
    assert!(forecast(2).contains("南向") && forecast(2).contains("关键先兆"));
    assert!(forecast(3).contains("范围与概率") && forecast(3).contains("粗略参考"));
    assert_eq!(AU_TIP_META[0].tag, "时机");
    for index in 1..AU_TIP_META.len() {
      assert!(AURORA_TIPS[index].contains(AU_TIP_META[index].tag));
    }
  }

  #[test]
  fn chain_follows_source_upstream_order_and_lite_reads_match_concepts() {
    assert_eq!(AU_CHAIN.map(|node| node.index), [1, 2, 0, 3]);
    assert_eq!(AU_CHAIN[0].role, AU_FORECAST_META[1].cue);
    assert_eq!(AU_CHAIN[1].role, AU_FORECAST_META[2].cue);
    assert_eq!(AU_CHAIN[3].role, AU_FORECAST_META[3].read);
    assert_eq!(AU_FORECAST_META[2].chain_name, "Bz");
    assert!(
      AURORA_FORECAST[2]
        .0
        .starts_with(AU_FORECAST_META[2].chain_name)
    );
    assert_eq!(AU_LITE_READS[0], AU_CONCEPT_META[1].read);
    assert_eq!(AU_LITE_READS[1], AU_CONCEPT_META[2].read);
    assert!(AU_CONCEPT_META[4].read.starts_with(AU_LITE_READS[2]));
  }

  #[test]
  fn band_span_and_text_count_derive_from_tables() {
    assert_eq!(band_span(), Some((50, 432)));
    assert_eq!(freq_mhz("50 MHz"), Some(50));
    assert_eq!(freq_mhz("432 MHz"), Some(432));
    assert_eq!(freq_mhz(""), None);
    assert_eq!(freq_mhz("MHz"), None);
    assert_eq!(freq_mhz("70000 MHz"), None);
    assert_eq!(AURORA_CONCEPTS.len(), 6);
    assert_eq!(AURORA_BANDS.len(), 4);
    assert_eq!(AURORA_FORECAST.len(), 4);
    assert_eq!(AURORA_TIPS.len(), 5);
    assert_eq!(text_count(), 37);
    assert_eq!(AuTone::Accent.as_str(), Some("accent"));
    assert_eq!(AuTone::Gold.as_str(), Some("gold"));
    assert_eq!(AuTone::Neutral.as_str(), None);
  }
}
