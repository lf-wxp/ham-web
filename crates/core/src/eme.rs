//! EME 月面反射：天线阵列、功率与操作。

/// 核心概念。
pub const EME_CONCEPTS: &[(&str, &str)] = &[
  (
    "EME",
    "Earth-Moon-Earth，利用月球反射电波，实现地球任意两地通联。",
  ),
  ("路径损耗", "往返约 250dB+，是业余通信中最苛刻的传播方式。"),
  ("月面窗口", "按月球位置与多普勒计算最佳通联窗口。"),
  (
    "天平动衰落 libration fading",
    "月面各点到地球的径向速度不同，使回波频率展宽并产生约 0.1～数 Hz 的快速衰落。",
  ),
  (
    "法拉第旋转",
    "线极化波穿过电离层时极化面旋转，EME 常用圆极化天线以规避其影响。",
  ),
];

/// 设备要求。
pub const EME_REQUIREMENTS: &[(&str, &str, &str)] = &[
  ("天线", "高增益阵列", "多个八木组成阵列或大型抛物面。"),
  ("功率", "数十至数百瓦", "需大功率功放与低损耗馈线。"),
  (
    "模式",
    "Q65 等弱信号模式",
    "现以 Q65 为主（JT65 已淘汰，两者是互不兼容的两种协议），大幅降低对功率与天线的要求。",
  ),
];

/// 操作要点。
pub const EME_TIPS: &[&str] = &[
  "现代 EME 以 Q65 为主的弱信号数字模式，小台站也能参与；JT65 已被淘汰且已从新版 WSJT-X 移除，与 Q65 不兼容。",
  "2m EME 用 144MHz，是最热门的 EME 波段。",
  "精确对准月球并补偿多普勒频率漂移。",
];

/// 呈现语义色（与页面 `data-tone` 一致）：中性不带属性，沿用默认灰。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum EmeTone {
  Neutral,
  Blue,
}

impl EmeTone {
  /// 页面 `data-tone` 的取值；中性返回 `None`。
  #[must_use]
  pub const fn as_str(self) -> Option<&'static str> {
    match self {
      Self::Blue => Some("blue"),
      Self::Neutral => None,
    }
  }
}

/// 概念卡呈现元数据，与 [`EME_CONCEPTS`] 同下标（源顺序即展示顺序）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct EmeConceptMeta {
  /// 展示编码（`01`–`05`），只标展示顺序。
  pub no: &'static str,
  /// 英文名，只做扫读（各语言共用，不翻译）。
  pub en: &'static str,
  /// 读法键标签：只摘原文里的词。
  pub read_label: &'static str,
  /// 读法键读数：只摘原文里的词与数字。
  pub read: &'static str,
}

/// 五条概念的呈现元数据：机制 → 损耗 → 窗口 → 衰落 → 极化。
pub const EME_CONCEPT_META: [EmeConceptMeta; 5] = [
  EmeConceptMeta {
    no: "01",
    en: "EARTH–MOON–EARTH",
    read_label: "通联",
    read: "地球任意两地",
  },
  EmeConceptMeta {
    no: "02",
    en: "PATH LOSS",
    read_label: "往返",
    read: "250dB+",
  },
  EmeConceptMeta {
    no: "03",
    en: "MOON WINDOW",
    read_label: "依据",
    read: "月球位置 + 多普勒",
  },
  EmeConceptMeta {
    no: "04",
    en: "LIBRATION FADING",
    read_label: "衰落",
    read: "0.1～数 Hz",
  },
  EmeConceptMeta {
    no: "05",
    en: "FARADAY ROTATION",
    read_label: "对策",
    read: "圆极化",
  },
];

/// 设备要求台账呈现元数据，与 [`EME_REQUIREMENTS`] 同下标。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct EmeRequirementMeta {
  /// 展示编码（`01`–`03`）。
  pub no: &'static str,
  /// 英文名，只做扫读。
  pub en: &'static str,
  /// 摘录 chip：只摘原文里的词。
  pub tag: &'static str,
  /// 左侧竖轨与摘录 chip 的语义色。
  pub tone: EmeTone,
}

/// 三项设备要求的呈现元数据：天线 / 功率中性，模式蓝色。
pub const EME_REQUIREMENT_META: [EmeRequirementMeta; 3] = [
  EmeRequirementMeta {
    no: "01",
    en: "ANTENNA",
    tag: "阵列 / 抛物面",
    tone: EmeTone::Neutral,
  },
  EmeRequirementMeta {
    no: "02",
    en: "POWER",
    tag: "功放 + 馈线",
    tone: EmeTone::Neutral,
  },
  EmeRequirementMeta {
    no: "03",
    en: "MODE",
    tag: "Q65",
    tone: EmeTone::Blue,
  },
];

/// 操作要点呈现元数据，与 [`EME_TIPS`] 同下标。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct EmeTipMeta {
  /// 展示编码（`01`–`03`）。
  pub no: &'static str,
  /// 行内标签（模式 / 波段 / 对准），只摘正文里的词。
  pub tag: &'static str,
}

/// 三条操作要点的行内标签，只用于扫读，不新增步骤。
pub const EME_TIP_META: [EmeTipMeta; 3] = [
  EmeTipMeta {
    no: "01",
    tag: "模式",
  },
  EmeTipMeta {
    no: "02",
    tag: "波段",
  },
  EmeTipMeta {
    no: "03",
    tag: "对准",
  },
];

/// 可选的 EME 频段（MHz）：取各业余波段的名义频率，顺序即展示顺序。
pub const EME_BANDS_MHZ: [u32; 8] = [50, 144, 432, 1296, 2304, 3400, 5760, 10368];

/// 默认选中的 EME 频段（MHz）：也是最热门的 EME 波段。
pub const EME_DEFAULT_BAND_MHZ: u32 = 144;

/// 计划器输入项数：本台网格 / 对方网格 / 最低仰角 + 频段键组。
pub const EME_INPUT_COUNT: usize = 4;

/// 链路仪与窄屏三段尺共用的三个静态量读数（平均月距 / 往返损耗 / 弱信号模式）。
pub const EME_LINK_READS: [&str; 3] = ["384 400", "250 dB+", "Q65"];

/// 五条概念 × 2 字段 + 三项要求 × 3 字段 + 三条要点 = 22 段原文。
#[must_use]
pub fn text_count() -> usize {
  EME_CONCEPTS.len() * 2 + EME_REQUIREMENTS.len() * 3 + EME_TIPS.len()
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn eme_data_populated() {
    assert!(!EME_CONCEPTS.is_empty());
    assert!(EME_REQUIREMENTS.len() >= 3);
    assert!(!EME_TIPS.is_empty());
  }

  #[test]
  fn meta_arrays_match_source_rows() {
    assert_eq!(EME_CONCEPT_META.len(), EME_CONCEPTS.len());
    assert_eq!(EME_REQUIREMENT_META.len(), EME_REQUIREMENTS.len());
    assert_eq!(EME_TIP_META.len(), EME_TIPS.len());
    for (index, meta) in EME_CONCEPT_META.iter().enumerate() {
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert!(!meta.en.is_empty() && !meta.read_label.is_empty() && !meta.read.is_empty());
    }
    for (index, meta) in EME_REQUIREMENT_META.iter().enumerate() {
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert!(!meta.en.is_empty() && !meta.tag.is_empty());
    }
    for (index, meta) in EME_TIP_META.iter().enumerate() {
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert!(!meta.tag.is_empty());
    }
    assert_eq!(EME_REQUIREMENT_META[0].tone, EmeTone::Neutral);
    assert_eq!(EME_REQUIREMENT_META[1].tone, EmeTone::Neutral);
    assert_eq!(EME_REQUIREMENT_META[2].tone, EmeTone::Blue);
    assert_eq!(EME_REQUIREMENT_META[2].tone.as_str(), Some("blue"));
  }

  #[test]
  fn read_keys_tags_and_bands_come_from_source_text() {
    let concept = |index: usize| format!("{}{}", EME_CONCEPTS[index].0, EME_CONCEPTS[index].1);
    assert!(concept(0).contains("地球任意两地"));
    assert!(concept(1).contains("250dB+"));
    assert!(concept(2).contains("月球位置") && concept(2).contains("多普勒"));
    assert!(concept(3).contains("0.1～数 Hz"));
    assert!(concept(4).contains("圆极化"));
    for (index, meta) in EME_REQUIREMENT_META.iter().enumerate() {
      let note = EME_REQUIREMENTS[index].2;
      let parts: Vec<&str> = meta
        .tag
        .split(['/', '+'])
        .map(str::trim)
        .filter(|part| !part.is_empty())
        .collect();
      assert!(
        parts.iter().all(|part| note.contains(part)),
        "{} 的摘录应取自说明：{}",
        meta.no,
        note
      );
    }
    for (index, meta) in EME_TIP_META.iter().enumerate() {
      assert!(EME_TIPS[index].contains(meta.tag));
    }
    assert!(EME_TIPS.iter().any(|tip| tip.contains(EME_LINK_READS[2])));
    assert!(EME_CONCEPTS[1].1.contains("250"));
    assert!(EME_BANDS_MHZ.windows(2).all(|w| w[0] < w[1]));
    assert!(EME_BANDS_MHZ.contains(&EME_DEFAULT_BAND_MHZ));
    assert_eq!(EME_BANDS_MHZ.len(), 8);
    assert_eq!(EME_INPUT_COUNT, 4);
    assert_eq!(text_count(), 22);
  }
}
