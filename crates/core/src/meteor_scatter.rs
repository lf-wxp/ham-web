//! 流星散射（Meteor Scatter）：利用流星余迹反射完成 VHF 短时通联。

/// 核心概念。
pub const MS_CONCEPTS: &[(&str, &str)] = &[
  (
    "流星散射",
    "流星进入大气层留下的电离余迹可反射 VHF 电波，形成数秒到数十秒的短时传播窗口。",
  ),
  (
    "MSK144",
    "专为流星散射设计的弱信号模式，15 秒周期，可在极短余迹内完成一次交换。",
  ),
  (
    "适用波段",
    "6m（50 MHz）与 2m（144 MHz）为主，偶见 4m；远距离需借助余迹反射。",
  ),
  (
    "突发余迹",
    "大流星产生的强余迹可持续十几秒，足够完成一次完整 QSO。",
  ),
];

/// 主要流星雨（名称，峰值时段，说明）。
pub const METEOR_SHOWERS: &[(&str, &str, &str)] = &[
  (
    "象限仪座流星雨",
    "1 月初（约 1 月 3–4 日）",
    "年初最稳定的流星雨之一，ZHR 可达 120。",
  ),
  (
    "天琴座流星雨",
    "4 月下旬（约 4 月 22 日）",
    "中等流量，适合北半球 6m 试通。",
  ),
  (
    "宝瓶座 η 流星雨",
    "5 月上旬（约 5 月 5–6 日）",
    "哈雷彗星相关，南半球更佳。",
  ),
  (
    "英仙座流星雨",
    "8 月中旬（约 8 月 12–13 日）",
    "北半球最壮观的流星雨，流星散射黄金窗口。",
  ),
  (
    "猎户座流星雨",
    "10 月下旬（约 10 月 21 日）",
    "哈雷彗星相关，中等流量。",
  ),
  (
    "双子座流星雨",
    "12 月中旬（约 12 月 13–14 日）",
    "全年最强流星雨之一，ZHR 可达 150。",
  ),
];

/// 操作要点。
pub const MS_TIPS: &[&str] = &[
  "最佳时段在流星雨峰值前后的清晨（当地 2–6 点），此时地球迎向流星群。",
  "用 6m（50.260 MHz 等约定频点）配合 MSK144 序列化交换呼号与信号报告。",
  "余迹短暂，交换要极简：呼号 + 网格 + 报告，一次 burst 完成。",
  "配合路径中点上方约 95km（90–105km）的电离余迹区判断双方共同可见窗口 —— 灰线是 HF 天波的概念，不适用于流星散射。",
];

/// 概念卡呈现元数据，与 [`MS_CONCEPTS`] 同下标（源顺序即展示顺序）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct MsConceptMeta {
  /// 展示编码（`01`–`04`），只标展示顺序。
  pub no: &'static str,
  /// 英文名，只做扫读（各语言共用，不翻译）。
  pub en: &'static str,
  /// 读法键标签：只摘原文里的词。
  pub read_label: &'static str,
  /// 读法键读数：只摘原文里的词与数字。
  pub read: &'static str,
}

/// 四条概念的呈现元数据：机制 → 模式 → 波段 → 余迹。
pub const MS_CONCEPT_META: [MsConceptMeta; 4] = [
  MsConceptMeta {
    no: "01",
    en: "METEOR SCATTER",
    read_label: "窗口",
    read: "数秒到数十秒",
  },
  MsConceptMeta {
    no: "02",
    en: "MSK144",
    read_label: "周期",
    read: "15 秒",
  },
  MsConceptMeta {
    no: "03",
    en: "BANDS",
    read_label: "波段",
    read: "50 / 144 MHz",
  },
  MsConceptMeta {
    no: "04",
    en: "BURST TRAIL",
    read_label: "余迹",
    read: "十几秒",
  },
];

/// 流星雨台账呈现元数据，与 [`METEOR_SHOWERS`] 同下标（源顺序即月份顺序）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct MsShowerMeta {
  /// 展示编码（`S1`–`S6`），与年历标尺对应。
  pub code: &'static str,
  /// 峰值月份（1–12），用于年历落点；从「峰值时段」人工取月份，不做字符串推断。
  pub month: u8,
  /// 月份英文缩写（各语言共用，不翻译）。
  pub month_en: &'static str,
  /// 读法键：只摘原文里的 ZHR 与短语。
  pub read: &'static str,
  /// 说明里写明「黄金窗口」的场次（英仙座）用金线，其余用默认灰线。
  pub golden: bool,
}

/// 六场主要流星雨的呈现元数据（源顺序即月份顺序：1 → 12 月）。
pub const MS_SHOWER_META: [MsShowerMeta; 6] = [
  MsShowerMeta {
    code: "S1",
    month: 1,
    month_en: "JAN",
    read: "ZHR 120",
    golden: false,
  },
  MsShowerMeta {
    code: "S2",
    month: 4,
    month_en: "APR",
    read: "北半球 6m",
    golden: false,
  },
  MsShowerMeta {
    code: "S3",
    month: 5,
    month_en: "MAY",
    read: "南半球更佳",
    golden: false,
  },
  MsShowerMeta {
    code: "S4",
    month: 8,
    month_en: "AUG",
    read: "黄金窗口",
    golden: true,
  },
  MsShowerMeta {
    code: "S5",
    month: 10,
    month_en: "OCT",
    read: "哈雷彗星",
    golden: false,
  },
  MsShowerMeta {
    code: "S6",
    month: 12,
    month_en: "DEC",
    read: "ZHR 150",
    golden: false,
  },
];

/// 操作要点呈现元数据，与 [`MS_TIPS`] 同下标。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct MsTipMeta {
  /// 展示编码（`01`–`04`）。
  pub no: &'static str,
  /// 行内标签（时机 / 频点 / 交换 / 几何），只用于扫读。
  pub tag: &'static str,
}

/// 四条操作要点的行内标签。
pub const MS_TIP_META: [MsTipMeta; 4] = [
  MsTipMeta {
    no: "01",
    tag: "时机",
  },
  MsTipMeta {
    no: "02",
    tag: "频点",
  },
  MsTipMeta {
    no: "03",
    tag: "交换",
  },
  MsTipMeta {
    no: "04",
    tag: "几何",
  },
];

/// 四条概念 × 2 字段 + 六场流星雨 × 3 字段 + 四条要点的原文段数（30 段）。
#[must_use]
pub fn text_count() -> usize {
  MS_CONCEPTS.len() * 2 + METEOR_SHOWERS.len() * 3 + MS_TIPS.len()
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn meteor_scatter_data_populated() {
    assert!(MS_CONCEPTS.len() >= 3);
    assert!(METEOR_SHOWERS.len() >= 5);
    assert!(!MS_TIPS.is_empty());
    for (name, peak, desc) in METEOR_SHOWERS {
      assert!(!name.is_empty());
      assert!(!peak.is_empty());
      assert!(!desc.is_empty());
    }
  }

  #[test]
  fn meta_arrays_match_source_rows() {
    assert_eq!(MS_CONCEPT_META.len(), MS_CONCEPTS.len());
    assert_eq!(MS_SHOWER_META.len(), METEOR_SHOWERS.len());
    assert_eq!(MS_TIP_META.len(), MS_TIPS.len());
    for (index, meta) in MS_CONCEPT_META.iter().enumerate() {
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert!(!meta.en.is_empty());
      assert!(!meta.read_label.is_empty());
      assert!(!meta.read.is_empty());
    }
    for (index, meta) in MS_SHOWER_META.iter().enumerate() {
      assert_eq!(meta.code, format!("S{}", index + 1));
      assert_eq!(meta.month_en.len(), 3);
      assert!(meta.month_en.chars().all(|c| c.is_ascii_uppercase()));
      assert!(!meta.read.is_empty());
    }
    for (index, meta) in MS_TIP_META.iter().enumerate() {
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert!(!meta.tag.is_empty());
    }
  }

  #[test]
  fn concept_read_keys_come_from_source_text() {
    assert!(MS_CONCEPTS[0].1.contains(MS_CONCEPT_META[0].read));
    assert!(MS_CONCEPTS[1].1.contains(MS_CONCEPT_META[1].read));
    assert!(MS_CONCEPTS[2].1.contains("50"));
    assert!(MS_CONCEPTS[2].1.contains("144"));
    assert!(MS_CONCEPTS[3].1.contains(MS_CONCEPT_META[3].read));
  }

  #[test]
  fn shower_meta_months_are_ascending_and_golden_only_perseids() {
    let mut previous = 0;
    for (index, meta) in MS_SHOWER_META.iter().enumerate() {
      let (_name, peak, note) = METEOR_SHOWERS[index];
      assert!(meta.month > previous && meta.month <= 12);
      previous = meta.month;
      assert!(
        peak.contains(&format!("{} 月", meta.month)),
        "{peak} 应含峰值月份 {}",
        meta.month
      );
      let digits: String = meta.read.chars().filter(char::is_ascii_digit).collect();
      if !digits.is_empty() {
        assert!(note.contains(&digits), "{note} 应含读数 {digits}");
      } else {
        assert!(note.contains(meta.read), "{note} 应含读法键 {}", meta.read);
      }
      assert_eq!(meta.golden, note.contains("黄金窗口"));
    }
    assert_eq!(MS_SHOWER_META.map(|meta| meta.month), [1, 4, 5, 8, 10, 12]);
  }

  #[test]
  fn text_count_counts_every_source_field() {
    assert_eq!(MS_CONCEPTS.len(), 4);
    assert_eq!(METEOR_SHOWERS.len(), 6);
    assert_eq!(MS_TIPS.len(), 4);
    assert_eq!(text_count(), 30);
  }
}
