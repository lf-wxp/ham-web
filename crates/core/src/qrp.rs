//! QRP 低功率操作：理念、设备与技巧。

/// 核心概念。
pub const QRP_CONCEPTS: &[(&str, &str)] = &[
  (
    "QRP",
    "低功率操作；传统口径为 CW 不超过 5W、SSB 不超过 10W，口语中也常泛指 5W 以下。",
  ),
  ("QRPp", "极小功率操作，通常 1W 以下，挑战传播极限。"),
  (
    "QRP 精神",
    "以最小功率完成最远通联，重技巧与传播而非堆功率。",
  ),
  (
    "弱信号模式",
    "FT8 / WSPR / JS8 等弱信号模式让 QRP 也能完成远距离通联。",
  ),
  (
    "QRP 聚集频率",
    "各波段低端为 QRP 聚集区，如 40m 7.030、20m 14.060。",
  ),
];

/// 设备建议。
pub const QRP_RIGS: &[(&str, &str)] = &[
  (
    "QRP 收发信机",
    "Yaesu FT-818、ICOM IC-705 等内置电池的便携机（Xiegu G90 等 20W 机型可降功率当 QRP 使用）。",
  ),
  ("DIY 套件", "QRP Labs QCX 等低成本 CW 套件，焊接入门首选。"),
  (
    "天线",
    "高效谐振天线比功率更重要：全尺寸偶极、垂直或便携线天线。",
  ),
  ("电源", "磷酸铁锂 / 聚合物电池，轻便且放电特性好。"),
];

/// 操作要点。
pub const QRP_TIPS: &[&str] = &[
  "QRP 靠天吃饭，选对传播时间与波段比盲目发射更重要。",
  "优先 CW 与弱信号数字模式，SSB 小功率很难被抄收。",
  "主动报告 QRP 功率，许多电台会特别关照小功率信号。",
  "参加 QRP 竞赛与奖状（如 QRP DXCC、QRP ARCI），累积成就感。",
];

/// 一条核心概念的呈现元数据（与 [`QRP_CONCEPTS`] 源顺序一一对应）。
///
/// `no` 与 `en` 只作版面标签；`group` 决定概念落在「功率与姿态」（`power`）还是
/// 「传播与频率」（`prop`）；`creed` 标出被抬高的 QRP 精神一行；`read` / `modes` /
/// `spots` 只从对应原文的括注与词里摘出读数，不改写原文。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct QrpConceptMeta {
  pub key: &'static str,
  pub no: &'static str,
  pub en: &'static str,
  pub group: &'static str,
  pub creed: bool,
  pub read: &'static [(&'static str, &'static str)],
  pub modes: &'static [&'static str],
  pub spots: &'static [(&'static str, &'static str)],
}

const NO_READ: &[(&str, &str)] = &[];
const NO_MODES: &[&str] = &[];
const NO_SPOTS: &[(&str, &str)] = &[];

/// 5 条核心概念的编号、英文小标、分组与读数（顺序同 [`QRP_CONCEPTS`]）。
pub const QRP_CONCEPT_META: [QrpConceptMeta; 5] = [
  QrpConceptMeta {
    key: "qrp",
    no: "01",
    en: "STANDARD QRP",
    group: "power",
    creed: false,
    read: &[("CW", "≤ 5 W"), ("SSB", "≤ 10 W")],
    modes: NO_MODES,
    spots: NO_SPOTS,
  },
  QrpConceptMeta {
    key: "qrpp",
    no: "02",
    en: "ULTRA-LOW",
    group: "power",
    creed: false,
    read: &[("功率", "< 1 W")],
    modes: NO_MODES,
    spots: NO_SPOTS,
  },
  QrpConceptMeta {
    key: "spirit",
    no: "03",
    en: "THE SPIRIT",
    group: "power",
    creed: true,
    read: NO_READ,
    modes: NO_MODES,
    spots: NO_SPOTS,
  },
  QrpConceptMeta {
    key: "weak",
    no: "04",
    en: "WEAK SIGNAL",
    group: "prop",
    creed: false,
    read: NO_READ,
    modes: &["FT8", "WSPR", "JS8"],
    spots: NO_SPOTS,
  },
  QrpConceptMeta {
    key: "calling",
    no: "05",
    en: "CALLING SPOTS",
    group: "prop",
    creed: false,
    read: NO_READ,
    modes: NO_MODES,
    spots: &[("40m", "7.030"), ("20m", "14.060")],
  },
];

/// 一档功率口径的呈现元数据。
///
/// 四档只按「更小 → 更大」排列，不是线性刻度；`key` 供页面按语义定位档位（不依赖下标），
/// `limit` 来自概念括注与设备建议第 1 条的 20W 机型说明，`tone` 决定限值牌上沿 2px 色条。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct QrpTierMeta {
  pub key: &'static str,
  pub limit: &'static str,
  pub name: &'static str,
  pub note: &'static str,
  pub tone: &'static str,
}

/// 四档功率口径（`< 1W` / `≤ 5W` / `≤ 10W` / `20W`）。
pub const QRP_TIER_META: [QrpTierMeta; 4] = [
  QrpTierMeta {
    key: "qrpp",
    limit: "< 1 W",
    name: "QRPp",
    note: "极小功率",
    tone: "accent",
  },
  QrpTierMeta {
    key: "cw",
    limit: "≤ 5 W",
    name: "QRP · CW",
    note: "传统口径",
    tone: "blue",
  },
  QrpTierMeta {
    key: "ssb",
    limit: "≤ 10 W",
    name: "QRP · SSB",
    note: "传统口径",
    tone: "blue",
  },
  QrpTierMeta {
    key: "derate",
    limit: "20 W",
    name: "机型降功率",
    note: "如 G90",
    tone: "",
  },
];

/// 一件装台设备的呈现元数据（与 [`QRP_RIGS`] 源顺序一一对应）。
///
/// `glyph` 只决定四枚线稿字形（`rig` / `kit` / `antenna` / `power`），不表示频率、
/// 功率、增益或续航；`keys` 与 `lead` 只从对应原文摘词，不是必买清单或排名；
/// `elevated` 标出被抬高的一行（天线：效率 > 功率）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct QrpRigMeta {
  pub no: &'static str,
  pub en: &'static str,
  pub glyph: &'static str,
  pub keys: &'static [&'static str],
  pub lead: Option<&'static str>,
  pub elevated: bool,
}

/// 4 件装台设备的编号、英文小标、字形、摘词与是否抬高（顺序同 [`QRP_RIGS`]）。
pub const QRP_RIG_META: [QrpRigMeta; 4] = [
  QrpRigMeta {
    no: "01",
    en: "TRANSCEIVER",
    glyph: "rig",
    keys: &["内置电池", "可降功率"],
    lead: None,
    elevated: false,
  },
  QrpRigMeta {
    no: "02",
    en: "DIY KIT",
    glyph: "kit",
    keys: &["低成本", "焊接入门"],
    lead: None,
    elevated: false,
  },
  QrpRigMeta {
    no: "03",
    en: "ANTENNA",
    glyph: "antenna",
    keys: &["谐振", "全尺寸"],
    lead: Some("效率 > 功率"),
    elevated: true,
  },
  QrpRigMeta {
    no: "04",
    en: "POWER",
    glyph: "power",
    keys: &["轻便", "放电好"],
    lead: None,
    elevated: false,
  },
];

/// 一条上台要点的呈现元数据（与 [`QRP_TIPS`] 源顺序一一对应）。
///
/// `tag` 只从正文摘词；第 1 条是总则（`lead`），02–04 平行，不表示先后步骤。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct QrpTipMeta {
  pub key: &'static str,
  pub no: &'static str,
  pub tag: &'static str,
  pub en: &'static str,
  pub lead: bool,
}

/// 4 条上台要点的编号、中文短标签、英文小标与是否总则（顺序同 [`QRP_TIPS`]）。
pub const QRP_TIP_META: [QrpTipMeta; 4] = [
  QrpTipMeta {
    key: "prop",
    no: "01",
    tag: "传播",
    en: "CONDITIONS",
    lead: true,
  },
  QrpTipMeta {
    key: "mode",
    no: "02",
    tag: "模式",
    en: "MODE",
    lead: false,
  },
  QrpTipMeta {
    key: "report",
    no: "03",
    tag: "报功率",
    en: "REPORT",
    lead: false,
  },
  QrpTipMeta {
    key: "award",
    no: "04",
    tag: "赛事",
    en: "AWARDS",
    lead: false,
  },
];

/// 本页核心概念总数：5。
#[must_use]
pub fn qrp_concept_count() -> usize {
  QRP_CONCEPTS.len()
}

/// 「功率与姿态」组的概念数：3（QRP / QRPp / QRP 精神）。
#[must_use]
pub fn qrp_power_concept_count() -> usize {
  QRP_CONCEPT_META
    .iter()
    .filter(|meta| meta.group == "power")
    .count()
}

/// 「传播与频率」组的概念数：2（弱信号模式 / QRP 聚集频率）。
#[must_use]
pub fn qrp_prop_concept_count() -> usize {
  QRP_CONCEPT_META
    .iter()
    .filter(|meta| meta.group == "prop")
    .count()
}

/// 本页装台设备数：4。
#[must_use]
pub fn qrp_rig_count() -> usize {
  QRP_RIGS.len()
}

/// 本页上台要点数：4。
#[must_use]
pub fn qrp_tip_count() -> usize {
  QRP_TIPS.len()
}

/// 功率口径档数：4。
#[must_use]
pub fn qrp_tier_count() -> usize {
  QRP_TIER_META.len()
}

/// 按语义 key 找功率档下标（`qrpp` / `cw` / `ssb` / `derate`）；未知 key 回落到第一档。
#[must_use]
pub fn qrp_tier_index(key: &str) -> usize {
  QRP_TIER_META
    .iter()
    .position(|meta| meta.key == key)
    .unwrap_or(0)
}

/// 第 `index` 档限值去掉比较符与首尾空白：`≤ 5 W` → `5 W`；越界回落到第一档。
#[must_use]
pub fn qrp_tier_amount(index: usize) -> &'static str {
  let limit = QRP_TIER_META
    .get(index)
    .map_or(QRP_TIER_META[0].limit, |meta| meta.limit);
  limit.trim_start_matches(['<', '≤', ' '])
}

/// 第 `index` 档限值的数值部分：`≤ 5 W` → `5`；越界回落到第一档。
#[must_use]
pub fn qrp_tier_number(index: usize) -> &'static str {
  qrp_tier_amount(index).trim_end_matches(" W")
}

/// 本页条目总数：5 概念 + 4 设备 + 4 要点 = 13。
#[must_use]
pub fn qrp_item_count() -> usize {
  QRP_CONCEPTS.len() + QRP_RIGS.len() + QRP_TIPS.len()
}

/// 本页原文段数：5 对 + 4 对 + 4 条 = 22。
#[must_use]
pub fn qrp_segment_count() -> usize {
  QRP_CONCEPTS.len() * 2 + QRP_RIGS.len() * 2 + QRP_TIPS.len()
}

#[cfg(test)]
mod tests {
  use super::*;
  use std::collections::HashSet;

  #[test]
  fn qrp_data_populated() {
    assert!(QRP_CONCEPTS.len() >= 4);
    assert!(QRP_RIGS.len() >= 3);
    assert!(!QRP_TIPS.is_empty());
  }

  #[test]
  fn meta_lengths_and_numbers_match_the_source_tables() {
    assert_eq!(QRP_CONCEPT_META.len(), QRP_CONCEPTS.len());
    assert_eq!(QRP_RIG_META.len(), QRP_RIGS.len());
    assert_eq!(QRP_TIP_META.len(), QRP_TIPS.len());
    assert_eq!(
      QRP_CONCEPT_META.map(|meta| meta.key),
      ["qrp", "qrpp", "spirit", "weak", "calling"]
    );
    assert_eq!(
      QRP_CONCEPT_META.map(|meta| meta.no),
      ["01", "02", "03", "04", "05"]
    );
    assert_eq!(
      QRP_CONCEPT_META.map(|meta| meta.en),
      [
        "STANDARD QRP",
        "ULTRA-LOW",
        "THE SPIRIT",
        "WEAK SIGNAL",
        "CALLING SPOTS"
      ]
    );
    assert_eq!(
      QRP_CONCEPT_META.map(|meta| meta.group),
      ["power", "power", "power", "prop", "prop"]
    );
    assert_eq!(
      QRP_CONCEPT_META.map(|meta| meta.creed),
      [false, false, true, false, false]
    );
    assert_eq!(QRP_RIG_META.map(|meta| meta.no), ["01", "02", "03", "04"]);
    assert_eq!(
      QRP_RIG_META.map(|meta| meta.en),
      ["TRANSCEIVER", "DIY KIT", "ANTENNA", "POWER"]
    );
    assert_eq!(
      QRP_RIG_META.map(|meta| meta.glyph),
      ["rig", "kit", "antenna", "power"]
    );
    assert_eq!(
      QRP_RIG_META.map(|meta| meta.elevated),
      [false, false, true, false]
    );
    assert_eq!(QRP_TIP_META.map(|meta| meta.no), ["01", "02", "03", "04"]);
    assert_eq!(
      QRP_TIP_META.map(|meta| meta.tag),
      ["传播", "模式", "报功率", "赛事"]
    );
    assert_eq!(
      QRP_TIP_META.map(|meta| meta.en),
      ["CONDITIONS", "MODE", "REPORT", "AWARDS"]
    );
    assert_eq!(
      QRP_TIP_META.map(|meta| meta.lead),
      [true, false, false, false]
    );
  }

  #[test]
  fn qrp_tiers_are_ordered_from_smallest_to_largest() {
    assert_eq!(
      QRP_TIER_META.map(|meta| meta.key),
      ["qrpp", "cw", "ssb", "derate"]
    );
    assert_eq!(
      QRP_TIER_META.map(|meta| meta.limit),
      ["< 1 W", "≤ 5 W", "≤ 10 W", "20 W"]
    );
    assert_eq!(
      QRP_TIER_META.map(|meta| meta.tone),
      ["accent", "blue", "blue", ""]
    );
    assert_eq!(
      (0..QRP_TIER_META.len())
        .map(qrp_tier_number)
        .collect::<Vec<_>>(),
      ["1", "5", "10", "20"]
    );
    assert_eq!(
      (0..QRP_TIER_META.len())
        .map(qrp_tier_amount)
        .collect::<Vec<_>>(),
      ["1 W", "5 W", "10 W", "20 W"]
    );
    assert_eq!(qrp_tier_number(QRP_TIER_META.len()), "1");
    assert_eq!(qrp_tier_amount(QRP_TIER_META.len()), "1 W");
    // 四档限值与 20W 机型说明都来自原文括注 / 句子的数字。
    assert!(QRP_CONCEPTS[0].1.contains("5W") && QRP_CONCEPTS[0].1.contains("10W"));
    assert!(QRP_CONCEPTS[1].1.contains("1W"));
    assert!(QRP_RIGS[0].1.contains("20W"));
    for meta in QRP_TIER_META {
      assert!(!meta.limit.is_empty() && !meta.name.is_empty() && !meta.note.is_empty());
    }
  }

  #[test]
  fn tier_keys_locate_their_tiers() {
    assert_eq!(qrp_tier_index("qrpp"), 0);
    assert_eq!(qrp_tier_index("cw"), 1);
    assert_eq!(qrp_tier_index("ssb"), 2);
    assert_eq!(qrp_tier_index("derate"), 3);
    assert_eq!(qrp_tier_number(qrp_tier_index("cw")), "5");
    assert_eq!(qrp_tier_amount(qrp_tier_index("ssb")), "10 W");
    // 未知 key 回落第一档，不 panic。
    assert_eq!(qrp_tier_index("unknown"), 0);
    assert_eq!(qrp_tier_amount(qrp_tier_index("unknown")), "1 W");
  }

  #[test]
  fn concept_readings_are_quoted_from_their_own_sentence() {
    for (index, meta) in QRP_CONCEPT_META.iter().enumerate() {
      let text = QRP_CONCEPTS[index].1;
      for &(label, value) in meta.read {
        let digits = value.trim_start_matches(['<', '≤', ' ']).replace(' ', "");
        assert!(
          text.contains(&digits),
          "读数「{label} / {value}」不在原文里：{text}"
        );
      }
      for mode in meta.modes {
        assert!(text.contains(mode), "模式「{mode}」不在原文里：{text}");
      }
      for &(band, freq) in meta.spots {
        assert!(
          text.contains(band) && text.contains(freq),
          "频点「{band} {freq}」不在原文里：{text}"
        );
      }
    }
    assert!(!QRP_CONCEPT_META[0].read.is_empty());
    assert_eq!(QRP_CONCEPT_META[1].read, &[("功率", "< 1 W")]);
    assert_eq!(QRP_CONCEPT_META[3].modes, &["FT8", "WSPR", "JS8"]);
    assert_eq!(
      QRP_CONCEPT_META[4].spots,
      &[("40m", "7.030"), ("20m", "14.060")]
    );
  }

  #[test]
  fn rig_keys_are_taken_from_their_own_sentence() {
    for (meta, &(_, text)) in QRP_RIG_META.iter().zip(QRP_RIGS) {
      for key in meta.keys {
        assert!(
          key.chars().all(|ch| text.contains(ch)),
          "摘词「{key}」不在原文里：{text}"
        );
      }
      assert!(!meta.keys.is_empty());
    }
    let leads: Vec<Option<&str>> = QRP_RIG_META.iter().map(|meta| meta.lead).collect();
    assert_eq!(
      leads,
      [None, None, Some("效率 > 功率"), None],
      "只有天线一行带行动色摘词"
    );
    assert!(QRP_RIG_META[2].elevated && QRP_RIGS[2].1.contains("高效谐振天线"));
  }

  #[test]
  fn tip_tags_are_taken_from_their_own_sentence() {
    for (meta, tip) in QRP_TIP_META.iter().zip(QRP_TIPS) {
      let first = meta.tag.chars().next().unwrap_or('\0');
      assert!(
        tip.contains(first),
        "短标签「{}」不在原文里：{tip}",
        meta.tag
      );
    }
    let leads: Vec<bool> = QRP_TIP_META.iter().map(|meta| meta.lead).collect();
    assert_eq!(leads, [true, false, false, false]);
  }

  #[test]
  fn qrp_counts_are_derived_from_the_source_tables() {
    assert_eq!(qrp_concept_count(), 5);
    assert_eq!(qrp_power_concept_count(), 3);
    assert_eq!(qrp_prop_concept_count(), 2);
    assert_eq!(
      qrp_power_concept_count() + qrp_prop_concept_count(),
      qrp_concept_count()
    );
    assert_eq!(qrp_rig_count(), 4);
    assert_eq!(qrp_tip_count(), 4);
    assert_eq!(qrp_tier_count(), 4);
    assert_eq!(qrp_item_count(), 13);
    assert_eq!(qrp_segment_count(), 22);
    assert_eq!(
      qrp_segment_count(),
      QRP_CONCEPTS.len() * 2 + QRP_RIGS.len() * 2 + QRP_TIPS.len()
    );
  }

  #[test]
  fn qrp_strings_are_twenty_two_distinct_segments() {
    let mut all: Vec<&str> = Vec::new();
    for &(name, text) in QRP_CONCEPTS {
      all.extend([name, text]);
    }
    for &(name, text) in QRP_RIGS {
      all.extend([name, text]);
    }
    all.extend(QRP_TIPS.iter().copied());
    assert_eq!(all.len(), qrp_segment_count());
    let unique: HashSet<&str> = all.iter().copied().collect();
    assert_eq!(unique.len(), all.len());
  }
}
