//! 应急通信 EmComm：组织、频率与操作要点。

/// 核心概念与组织。
pub const EMCOMM_CONCEPTS: &[(&str, &str)] = &[
  (
    "ARES",
    "Amateur Radio Emergency Service，美国业余无线电应急服务组织。",
  ),
  (
    "RACES",
    "Radio Amateur Civil Emergency Service，美国业余无线电民间应急服务。",
  ),
  (
    "EmComm",
    "Emergency Communications，泛指利用业余无线电在灾害中提供通信保障。",
  ),
  (
    "NTS 报文 Radiogram",
    "北美国家交通系统的标准报文格式：报头（序号 / 优先级 / 处理指示 / 发起台 / 校验 / 地点 / 时间 / 日期）、收件人地址、正文、署名，用于结构化转发应急信息。",
  ),
  (
    "应急台站",
    "灾害现场与指挥中心之间的通信节点，通常电池供电、便携架设。",
  ),
  ("中继保障", "应急中继台提供大范围覆盖，是现场指挥的关键。"),
];

/// 应急常用频率。
pub const EMCOMM_FREQS: &[(&str, &str)] = &[
  (
    "145.000 MHz",
    "VHF 应急呼叫常用（中国，具体以主管部门公布为准）。",
  ),
  (
    "435.000 MHz",
    "UHF 应急呼叫常用（中国，具体以主管部门公布为准）。",
  ),
  (
    "7.050 MHz / 7.060 MHz",
    "HF 应急通信常用（中国 LSB，具体以主管部门公布为准）。",
  ),
  (
    "3.760 MHz",
    "HF 应急通信常用（中国 LSB，具体以主管部门公布为准）。",
  ),
];

/// 操作要点。
pub const EMCOMM_TIPS: &[&str] = &[
  "应急通信必须服从统一指挥，先听后发，避免占用与干扰。",
  "优先保障生命财产安全相关的信息传递，用语简明准确。",
  "准备独立于市电的电源：电池、发电机、太阳能。",
  "平时多参加应急演练，熟悉预案与频点。",
  "记录完整通信日志，重要信息复诵确认。",
];

/// NTS 报文概念在 [`EMCOMM_CONCEPTS`] 里的下标（第 4 条）。
pub const EMCOMM_NTS_INDEX: usize = 3;

/// 一条组织 / 概念的呈现元数据（与 [`EMCOMM_CONCEPTS`] 前 3 条一一对应）。
///
/// `no` 与 `en` 只作版面标签；`scope` 的「美国」与组织类型词（应急服务 / 民间应急）
/// 取自原文，`通用术语` 是编辑标签（原文写「泛指…」，没有这四个字）；
/// `tone` 决定证章卡顶条与字形色相，不表示优先级或隶属。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct EmcommOrgMeta {
  pub key: &'static str,
  pub no: &'static str,
  pub en: &'static str,
  pub scope: &'static str,
  pub tone: &'static str,
}

/// 3 条组织与概念的编号、英文小标、地域 / 类型标签与色相（顺序同 [`EMCOMM_CONCEPTS`]）。
pub const EMCOMM_ORG_META: [EmcommOrgMeta; 3] = [
  EmcommOrgMeta {
    key: "ares",
    no: "01",
    en: "AMATEUR RADIO EMERGENCY SERVICE",
    scope: "美国 · 应急服务",
    tone: "accent",
  },
  EmcommOrgMeta {
    key: "races",
    no: "02",
    en: "RADIO AMATEUR CIVIL EMERGENCY SERVICE",
    scope: "美国 · 民间应急",
    tone: "blue",
  },
  EmcommOrgMeta {
    key: "emcomm",
    no: "03",
    en: "EMERGENCY COMMUNICATIONS",
    scope: "通用术语",
    tone: "gold",
  },
];

/// 一个现场节点的呈现元数据（与 [`EMCOMM_CONCEPTS`] 第 5、6 条一一对应）。
///
/// `keys` 只从对应原文摘词，用于扫读；不表示拓扑、距离或操作步骤。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct EmcommNodeMeta {
  pub key: &'static str,
  pub en: &'static str,
  pub tone: &'static str,
  pub keys: &'static [&'static str],
}

/// 2 个现场节点（应急台站 / 中继保障）的英文小标、色相与摘词。
pub const EMCOMM_NODE_META: [EmcommNodeMeta; 2] = [
  EmcommNodeMeta {
    key: "station",
    en: "EMERGENCY STATION",
    tone: "accent",
    keys: &["灾害现场 ↔ 指挥中心", "电池供电", "便携架设"],
  },
  EmcommNodeMeta {
    key: "repeater",
    en: "REPEATER SUPPORT",
    tone: "blue",
    keys: &["大范围覆盖", "现场指挥关键"],
  },
];

/// NTS 报文卡的呈现元数据（与 [`EMCOMM_CONCEPTS`] 第 4 条对应）。
///
/// `glyph` 只决定卡片字形；`fields` 是报头括注里的八段，`tail` 是括注后的三段，
/// 顺序照原文，不新增报头字段或优先级说明。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct EmcommNtsMeta {
  pub key: &'static str,
  pub glyph: &'static str,
  pub en: &'static str,
  pub fields: &'static [&'static str],
  pub tail: &'static [&'static str],
}

/// NTS 报文卡的英文小标、报头八段与尾部三段。
pub const EMCOMM_NTS_META: EmcommNtsMeta = EmcommNtsMeta {
  key: "nts",
  glyph: "nts",
  en: "NTS RADIOGRAM",
  fields: &[
    "序号",
    "优先级",
    "处理指示",
    "发起台",
    "校验",
    "地点",
    "时间",
    "日期",
  ],
  tail: &["收件人地址", "正文", "署名"],
};

/// 一条应急频率的呈现元数据（与 [`EMCOMM_FREQS`] 源顺序一一对应）。
///
/// `band` / `value` / `unit` / `usage` / `mode` 只从原文取词：VHF / UHF 原文未给模式，
/// 所以 `mode` 为 `None`；HF 写明 LSB。`long` 标出 7.050 / 7.060 这类长读数，
/// 用于降一档字号，不是新的频点。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct EmcommFreqMeta {
  pub key: &'static str,
  pub band: &'static str,
  pub value: &'static str,
  pub unit: &'static str,
  pub usage: &'static str,
  pub mode: Option<&'static str>,
  pub long: bool,
}

/// 4 条应急频率的波段、频值、用途与模式（顺序同 [`EMCOMM_FREQS`]）。
pub const EMCOMM_FREQ_META: [EmcommFreqMeta; 4] = [
  EmcommFreqMeta {
    key: "vhf",
    band: "VHF",
    value: "145.000",
    unit: "MHz",
    usage: "应急呼叫常用",
    mode: None,
    long: false,
  },
  EmcommFreqMeta {
    key: "uhf",
    band: "UHF",
    value: "435.000",
    unit: "MHz",
    usage: "应急呼叫常用",
    mode: None,
    long: false,
  },
  EmcommFreqMeta {
    key: "hf-7",
    band: "HF",
    value: "7.050 / 7.060",
    unit: "MHz",
    usage: "应急通信常用",
    mode: Some("LSB"),
    long: true,
  },
  EmcommFreqMeta {
    key: "hf-3",
    band: "HF",
    value: "3.760",
    unit: "MHz",
    usage: "应急通信常用",
    mode: Some("LSB"),
    long: false,
  },
];

/// 波段分组顺序（按原文出现顺序 VHF → UHF → HF，不表示频率高低或优先级）。
pub const EMCOMM_BAND_ORDER: [&str; 3] = ["VHF", "UHF", "HF"];

/// 一条操作要点的呈现元数据（与 [`EMCOMM_TIPS`] 源顺序一一对应）。
///
/// `tag` 的 02–05 取自正文词素；第 1 条 `总则` 是编辑标签（`lead`），正文写的是
/// 「统一指挥，先听后发」。02–05 平行，不表示执行步骤。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct EmcommRuleMeta {
  pub key: &'static str,
  pub no: &'static str,
  pub tag: &'static str,
  pub en: &'static str,
  pub lead: bool,
}

/// 5 条值班要点的编号、中文短标签、英文小标与是否总则（顺序同 [`EMCOMM_TIPS`]）。
pub const EMCOMM_RULE_META: [EmcommRuleMeta; 5] = [
  EmcommRuleMeta {
    key: "command",
    no: "01",
    tag: "总则",
    en: "COMMAND",
    lead: true,
  },
  EmcommRuleMeta {
    key: "priority",
    no: "02",
    tag: "优先级",
    en: "PRIORITY",
    lead: false,
  },
  EmcommRuleMeta {
    key: "power",
    no: "03",
    tag: "电源",
    en: "POWER",
    lead: false,
  },
  EmcommRuleMeta {
    key: "drill",
    no: "04",
    tag: "演练",
    en: "DRILL",
    lead: false,
  },
  EmcommRuleMeta {
    key: "log",
    no: "05",
    tag: "日志",
    en: "LOG",
    lead: false,
  },
];

/// 本页核心概念总数：6（3 组织与概念 + 2 现场节点 + 1 种报文）。
#[must_use]
pub fn emcomm_concept_count() -> usize {
  EMCOMM_CONCEPTS.len()
}

/// 组织与概念数：3（ARES / RACES / EmComm）。
#[must_use]
pub fn emcomm_org_count() -> usize {
  EMCOMM_ORG_META.len()
}

/// 现场节点数：2（应急台站 / 中继保障）。
#[must_use]
pub fn emcomm_node_count() -> usize {
  EMCOMM_NODE_META.len()
}

/// 报文种数：1（[`EMCOMM_NTS_META`] 一种 NTS 报文）。
#[must_use]
pub fn emcomm_traffic_count() -> usize {
  usize::from(!EMCOMM_NTS_META.key.is_empty())
}

/// 本页应急频率条数：4。
#[must_use]
pub fn emcomm_freq_count() -> usize {
  EMCOMM_FREQS.len()
}

/// 波段分组数：3（VHF / UHF / HF）。
#[must_use]
pub fn emcomm_band_count() -> usize {
  EMCOMM_BAND_ORDER.len()
}

/// 本页操作要点数：5。
#[must_use]
pub fn emcomm_rule_count() -> usize {
  EMCOMM_TIPS.len()
}

/// 本页条目总数：6 概念 + 4 频率 + 5 要点 = 15。
#[must_use]
pub fn emcomm_item_count() -> usize {
  EMCOMM_CONCEPTS.len() + EMCOMM_FREQS.len() + EMCOMM_TIPS.len()
}

/// 本页原文段数：6 对 + 4 对 + 5 条 = 25。
#[must_use]
pub fn emcomm_segment_count() -> usize {
  EMCOMM_CONCEPTS.len() * 2 + EMCOMM_FREQS.len() * 2 + EMCOMM_TIPS.len()
}

/// 频值总数：`7.050 / 7.060` 共用一条原文，按 `/` 拆开后是 5 个频值。
#[must_use]
pub fn emcomm_freq_value_count() -> usize {
  EMCOMM_FREQ_META
    .iter()
    .map(|meta| {
      meta
        .value
        .split('/')
        .filter(|part| !part.trim().is_empty())
        .count()
    })
    .sum()
}

/// 第 `band` 个波段下的频率条数；未知波段回落 0。
#[must_use]
pub fn emcomm_band_freq_count(band: &str) -> usize {
  EMCOMM_FREQ_META
    .iter()
    .filter(|meta| meta.band == band)
    .count()
}

/// 第 `band` 个波段的用途与模式（取该波段第一条频率的原文词）：HF 为 `LSB`，其余为 `None`。
#[must_use]
pub fn emcomm_band_usage(band: &str) -> Option<(&'static str, Option<&'static str>)> {
  EMCOMM_FREQ_META
    .iter()
    .find(|meta| meta.band == band)
    .map(|meta| (meta.usage, meta.mode))
}

/// 第 1 条总则的下标（按 `lead` 找，不依赖顺序）。
#[must_use]
pub fn emcomm_lead_rule_index() -> usize {
  EMCOMM_RULE_META
    .iter()
    .position(|meta| meta.lead)
    .unwrap_or(0)
}

#[cfg(test)]
mod tests {
  use super::*;
  use std::collections::HashSet;

  #[test]
  fn emcomm_data_populated() {
    assert!(!EMCOMM_CONCEPTS.is_empty());
    assert!(!EMCOMM_FREQS.is_empty());
    assert!(!EMCOMM_TIPS.is_empty());
  }

  #[test]
  fn meta_lengths_and_labels_match_the_source_tables() {
    assert_eq!(
      EMCOMM_ORG_META.len() + EMCOMM_NODE_META.len() + 1,
      EMCOMM_CONCEPTS.len()
    );
    assert_eq!(
      EMCOMM_ORG_META.map(|meta| meta.key),
      ["ares", "races", "emcomm"]
    );
    assert_eq!(EMCOMM_ORG_META.map(|meta| meta.no), ["01", "02", "03"]);
    assert_eq!(
      EMCOMM_ORG_META.map(|meta| meta.en),
      [
        "AMATEUR RADIO EMERGENCY SERVICE",
        "RADIO AMATEUR CIVIL EMERGENCY SERVICE",
        "EMERGENCY COMMUNICATIONS"
      ]
    );
    assert_eq!(
      EMCOMM_ORG_META.map(|meta| meta.scope),
      ["美国 · 应急服务", "美国 · 民间应急", "通用术语"]
    );
    assert_eq!(
      EMCOMM_ORG_META.map(|meta| meta.tone),
      ["accent", "blue", "gold"]
    );
    for (index, meta) in EMCOMM_ORG_META.iter().enumerate() {
      assert_eq!(EMCOMM_CONCEPTS[index].0, ["ARES", "RACES", "EmComm"][index]);
      let text = EMCOMM_CONCEPTS[index].1;
      assert!(
        text.to_lowercase().contains(&meta.en.to_lowercase()),
        "英文全称「{}」不在原文里：{text}",
        meta.en
      );
      // scope 里除编辑标签「通用术语」外，其余词元都照原文出现。
      let tokens: &[&str] = match meta.scope {
        "美国 · 应急服务" => &["美国", "应急服务"],
        "美国 · 民间应急" => &["美国", "民间应急"],
        "通用术语" => &[],
        other => panic!("未登记的 scope 标签：{other}"),
      };
      for token in tokens {
        assert!(
          text.contains(token),
          "标签词元「{token}」不在原文里：{text}"
        );
      }
    }
    assert_eq!(
      EMCOMM_NODE_META.map(|meta| meta.key),
      ["station", "repeater"]
    );
    assert_eq!(
      EMCOMM_NODE_META.map(|meta| meta.en),
      ["EMERGENCY STATION", "REPEATER SUPPORT"]
    );
    assert_eq!(EMCOMM_NODE_META.map(|meta| meta.tone), ["accent", "blue"]);
    let node_start = EMCOMM_CONCEPTS.len() - EMCOMM_NODE_META.len();
    for (offset, meta) in EMCOMM_NODE_META.iter().enumerate() {
      assert_eq!(
        EMCOMM_CONCEPTS[node_start + offset].0,
        ["应急台站", "中继保障"][offset]
      );
      let text = EMCOMM_CONCEPTS[node_start + offset].1;
      for key in meta.keys {
        // 摘词会把原文的「与」写成 ↔（灾害现场 ↔ 指挥中心），方向符本身不取原文。
        let from_text = key
          .chars()
          .all(|ch| ch.is_whitespace() || ch == '↔' || text.contains(ch));
        assert!(from_text, "摘词「{key}」不在原文里：{text}");
      }
      assert!(!meta.keys.is_empty());
    }
    assert_eq!(EMCOMM_NTS_META.key, "nts");
    assert_eq!(EMCOMM_NTS_META.glyph, "nts");
    assert_eq!(EMCOMM_NTS_META.en, "NTS RADIOGRAM");
    let (nts_term, nts_text) = EMCOMM_CONCEPTS[EMCOMM_NTS_INDEX];
    assert_eq!(nts_term, "NTS 报文 Radiogram");
    for field in EMCOMM_NTS_META.fields {
      assert!(
        nts_text.contains(field),
        "报头字段「{field}」不在原文里：{nts_text}"
      );
    }
    for part in EMCOMM_NTS_META.tail {
      assert!(
        nts_text.contains(part),
        "报尾「{part}」不在原文里：{nts_text}"
      );
    }
    // 报头八段与尾部三段顺序照原文括注：八段都在「报头（…）」里，且依次出现。
    let preamble = nts_text
      .split_once("报头（")
      .and_then(|(_, rest)| rest.split_once('）'))
      .map(|(head, _)| head)
      .unwrap_or_default();
    let mut cursor = 0;
    for field in EMCOMM_NTS_META.fields {
      let hit = preamble[cursor..]
        .find(field)
        .unwrap_or_else(|| panic!("报头字段「{field}」未按顺序出现在括注里：{preamble}"));
      cursor += hit + field.len();
    }
    assert_eq!(EMCOMM_NTS_META.fields.len(), 8);
    assert_eq!(EMCOMM_NTS_META.tail, &["收件人地址", "正文", "署名"]);
  }

  #[test]
  fn freq_meta_matches_the_source_strings() {
    assert_eq!(EMCOMM_FREQ_META.len(), EMCOMM_FREQS.len());
    for (meta, &(name, text)) in EMCOMM_FREQ_META.iter().zip(EMCOMM_FREQS) {
      // 原文词条写法是「7.050 MHz / 7.060 MHz」：频值按出现顺序逐个对上，单位落在其后。
      let mut cursor = 0;
      for part in meta
        .value
        .split('/')
        .map(str::trim)
        .filter(|p| !p.is_empty())
      {
        let hit = name[cursor..]
          .find(part)
          .unwrap_or_else(|| panic!("频值「{part}」未按顺序出现在原文词条「{name}」里"));
        cursor += hit + part.len();
      }
      assert!(
        name[cursor..].contains(meta.unit),
        "单位「{}」不在原文词条里：{name}",
        meta.unit
      );
      assert!(
        text.contains(meta.band),
        "波段「{}」不在说明里：{text}",
        meta.band
      );
      assert!(
        text.contains(meta.usage),
        "用途「{}」不在说明里：{text}",
        meta.usage
      );
      match meta.mode {
        Some(mode) => assert!(text.contains(mode), "模式「{mode}」不在说明里：{text}"),
        None => assert!(!text.contains("LSB") && !text.contains("FM")),
      }
      if meta.long {
        assert!(
          meta.value.contains('/'),
          "长读数应含多个频值：{}",
          meta.value
        );
      }
    }
    assert_eq!(
      EMCOMM_FREQ_META.map(|meta| meta.key),
      ["vhf", "uhf", "hf-7", "hf-3"]
    );
    assert_eq!(
      EMCOMM_FREQ_META.map(|meta| meta.band),
      ["VHF", "UHF", "HF", "HF"]
    );
    assert_eq!(
      EMCOMM_FREQ_META.map(|meta| meta.mode),
      [None, None, Some("LSB"), Some("LSB")]
    );
    assert_eq!(
      EMCOMM_FREQ_META.map(|meta| meta.long),
      [false, false, true, false]
    );
  }

  #[test]
  fn band_order_covers_every_freq_and_keeps_counts() {
    for meta in EMCOMM_FREQ_META {
      assert!(
        EMCOMM_BAND_ORDER.contains(&meta.band),
        "频率波段「{}」未登记在波段顺序里",
        meta.band
      );
    }
    assert_eq!(EMCOMM_BAND_ORDER, ["VHF", "UHF", "HF"]);
    assert_eq!(emcomm_band_freq_count("VHF"), 1);
    assert_eq!(emcomm_band_freq_count("UHF"), 1);
    assert_eq!(emcomm_band_freq_count("HF"), 2);
    assert_eq!(emcomm_band_freq_count("unknown"), 0);
    assert_eq!(emcomm_band_usage("VHF"), Some(("应急呼叫常用", None)));
    assert_eq!(emcomm_band_usage("UHF"), Some(("应急呼叫常用", None)));
    assert_eq!(emcomm_band_usage("HF"), Some(("应急通信常用", Some("LSB"))));
    assert_eq!(emcomm_band_usage("unknown"), None);
    for band in EMCOMM_BAND_ORDER {
      assert!(emcomm_band_freq_count(band) > 0);
    }
  }

  #[test]
  fn rule_meta_matches_the_source_tips() {
    assert_eq!(EMCOMM_RULE_META.len(), EMCOMM_TIPS.len());
    assert_eq!(
      EMCOMM_RULE_META.map(|meta| meta.key),
      ["command", "priority", "power", "drill", "log"]
    );
    assert_eq!(
      EMCOMM_RULE_META.map(|meta| meta.no),
      ["01", "02", "03", "04", "05"]
    );
    assert_eq!(
      EMCOMM_RULE_META.map(|meta| meta.tag),
      ["总则", "优先级", "电源", "演练", "日志"]
    );
    assert_eq!(
      EMCOMM_RULE_META.map(|meta| meta.en),
      ["COMMAND", "PRIORITY", "POWER", "DRILL", "LOG"]
    );
    assert_eq!(
      EMCOMM_RULE_META.map(|meta| meta.lead),
      [true, false, false, false, false]
    );
    for (meta, tip) in EMCOMM_RULE_META.iter().zip(EMCOMM_TIPS) {
      if meta.lead {
        // 第 1 条的总则标签是编辑标签（总则），正文里写的是「统一指挥，先听后发」。
        assert_eq!(meta.tag, "总则");
        assert!(tip.contains("统一指挥") && tip.contains("先听后发"));
        continue;
      }
      // 「优先级」的原文写「优先…」，其余三条短标签整词出现在正文。
      let token = match meta.tag {
        "优先级" => "优先",
        "电源" => "电源",
        "演练" => "演练",
        "日志" => "日志",
        other => panic!("未登记的短标签：{other}"),
      };
      assert!(
        tip.contains(token),
        "短标签词元「{token}」不在原文里：{tip}"
      );
    }
    // 只有第 1 条总则同时写明「统一指挥」与「先听后发」。
    let lead = EMCOMM_TIPS[emcomm_lead_rule_index()];
    let leads: Vec<&str> = EMCOMM_TIPS
      .iter()
      .copied()
      .filter(|tip| tip.contains("统一指挥") && tip.contains("先听后发"))
      .collect();
    assert_eq!(leads, vec![lead]);
    assert_eq!(EMCOMM_RULE_META.iter().filter(|meta| meta.lead).count(), 1);
  }

  #[test]
  fn emcomm_counts_are_derived_from_the_source_tables() {
    assert_eq!(emcomm_concept_count(), 6);
    assert_eq!(emcomm_org_count(), 3);
    assert_eq!(emcomm_node_count(), 2);
    assert_eq!(emcomm_traffic_count(), 1);
    assert_eq!(emcomm_freq_count(), 4);
    assert_eq!(emcomm_band_count(), 3);
    assert_eq!(emcomm_rule_count(), 5);
    assert_eq!(emcomm_item_count(), 15);
    assert_eq!(emcomm_segment_count(), 25);
    assert_eq!(emcomm_freq_value_count(), 5);
    assert_eq!(
      emcomm_org_count() + emcomm_node_count() + 1,
      emcomm_concept_count()
    );
    assert_eq!(
      emcomm_segment_count(),
      EMCOMM_CONCEPTS.len() * 2 + EMCOMM_FREQS.len() * 2 + EMCOMM_TIPS.len()
    );
    assert_eq!(
      (0..emcomm_band_count())
        .map(|index| emcomm_band_freq_count(EMCOMM_BAND_ORDER[index]))
        .sum::<usize>(),
      emcomm_freq_count()
    );
  }

  #[test]
  fn emcomm_strings_are_twenty_five_segments_with_shared_hf_note() {
    let mut all: Vec<&str> = Vec::new();
    for &(name, text) in EMCOMM_CONCEPTS {
      all.extend([name, text]);
    }
    for &(name, text) in EMCOMM_FREQS {
      all.extend([name, text]);
    }
    all.extend(EMCOMM_TIPS.iter().copied());
    assert_eq!(all.len(), emcomm_segment_count());
    let unique: HashSet<&str> = all.iter().copied().collect();
    // 两条 HF 频率共用一条说明，所以 25 段里只有 24 条互不相同的文本。
    assert_eq!(unique.len(), all.len() - 1);
    assert_eq!(
      EMCOMM_FREQS[2].1, EMCOMM_FREQS[3].1,
      "两条 HF 频率共用同一条说明"
    );
  }
}
