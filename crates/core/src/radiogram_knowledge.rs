//! NTS Radiogram / ICS-213：两种应急通信报文的格式速查。
//!
//! 格式按 ARRL 国家流量系统（NTS）与 FEMA 事件指挥系统（ICS）的公开标准。

use crate::radiogram::{NtsRadiogram, Precedence};

/// 核心概念（名称 / 说明）。
pub const RADIOGRAM_CONCEPTS: &[(&str, &str)] = &[
  (
    "NTS Radiogram",
    "ARRL 国家流量系统（NTS）的标准无线电报格式：固定报头（preamble）+ 收件人地址 + 正文 + 签名，正文前后各有一个 BT（语音里说 BREAK）分隔，靠「检查」（check）字段让收报站核对抄收是否漏字。",
  ),
  (
    "报头 Preamble",
    "第一行：编号、优先级、处理指令（可选）、台站、检查、地点、时间（可选）、日期。除「检查」外，其余字段在转发过程中不得更改。",
  ),
  (
    "检查 Check",
    "正文的词 / 组数：纯字母词、纯数字组、混合字母数字组、单独出现的标点各算 1。收报站抄收后点数对照，不同即说明有错。",
  ),
  (
    "优先级 Precedence",
    "紧急 EMERGENCY / 优先 P / 福利 W / 常规 R 四档，决定报文在网络里的传递优先权；紧急在报头里必须拼写全称，不写缩写。",
  ),
  (
    "处理指令 HX",
    "可选的投递方式指令（HXA–HXG），如电话投递、限时取消、回报收到时间等。",
  ),
  (
    "ICS-213",
    "FEMA 事件指挥系统（ICS）的通用消息表：九宫格式的字段表，供现场各指挥单元之间传递书面消息，与 NTS Radiogram 是两套并行的格式。",
  ),
];

/// NTS Radiogram 报头字段（字段 / 含义 / 是否必填）。
pub const NTS_PREAMBLE_FIELDS: &[(&str, &str, &str)] = &[
  ("编号", "由发信站分配，用于追踪", "必填"),
  ("优先级", "EMERGENCY / P / W / R 四档", "必填"),
  ("处理指令", "HXA–HXG，投递方式指令", "可选"),
  ("台站", "发信站的呼号", "必填"),
  ("检查", "正文的词 / 组数", "必填（自动计算）"),
  ("地点", "发信城市 + 州（两字母）", "必填"),
  ("时间", "发信时间（4 位数字）", "可选"),
  ("日期", "发信日期（如 JAN 15）", "必填"),
];

/// 优先级表（缩写 / 名称 / 说明）。
pub const PRECEDENCE_TABLE: &[(&str, &str, &str)] = &[
  (
    "E",
    "紧急 EMERGENCY",
    "涉及生命财产即时危险，其他流量一律让路。报头里写全称 EMERGENCY，不写 E。",
  ),
  ("P", "优先 PRIORITY", "重要但有时间限制，先于福利与常规。"),
  (
    "W",
    "福利 WELFARE",
    "灾难期间关于个人健康 / 安全的查询或报告。",
  ),
  ("R", "常规 ROUTINE", "日常消息，最低优先权。"),
];

/// 处理指令表（指令 / 说明）。
pub const HX_TABLE: &[(&str, &str)] = &[
  ("HXA", "授权在指定英里数内用电话投递。"),
  ("HXB", "指定小时数内未送达则取消。"),
  ("HXC", "回报收到日期与时间。"),
  ("HXD", "回报经手转发站的身份。"),
  ("HXE", "送达站向收件人索取回复并回传。"),
  ("HXF", "保留到指定日期再投递。"),
  ("HXG", "邮件或电话投递。"),
];

/// ICS-213 字段表（字段 / 含义）。
pub const ICS213_FIELDS: &[(&str, &str)] = &[
  ("事件名称", "本次事件 / 演练的名称（可选）。"),
  ("收件人 To", "收件人姓名与职位。"),
  ("发件人 From", "发件人姓名与职位。"),
  ("主题 Subject", "一句话概括消息内容。"),
  ("日期 / 时间", "填发日期与时间。"),
  ("消息 Message", "正文，简明扼要。"),
  ("批准人 Approved by", "批准该消息的人员与职位。"),
  ("回复 / 回复人", "对方的回复与回复人。"),
];

/// 要点。
pub const RADIOGRAM_TIPS: &[&str] = &[
  "「检查」是 NTS 报文的核心：正文写好后点数填进报头，收报站抄完再点一遍，不同即知道抄漏了。",
  "正文每个「组」（词 / 数字 / 混合 / 拼出的标点词）算 1；句号写成字母 X，X 本身也算 1 组，且不能做正文的最后一组；正文前后的 BT（语音里的 BREAK）不算。",
  "优先级按实际紧急程度填，不要滥用「紧急」——应急网络靠这四档分配资源。",
  "ICS-213 面向现场指挥单元之间的书面往来，NTS Radiogram 面向业余网络的长距离传递，两者不互通。",
];

/// 报头字段的英文微标签（与 [`NTS_PREAMBLE_FIELDS`] 同序，只用于样例槽位排版）。
pub const PREAMBLE_EN: [&str; 8] = [
  "NUMBER",
  "PRECEDENCE",
  "HX",
  "STATION",
  "CHECK",
  "PLACE",
  "TIME",
  "DATE",
];

/// 报头字段的三态（由 [`NTS_PREAMBLE_FIELDS`] 的「是否必填」列派生）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum PreambleStatus {
  /// 必填（不含自动计算）。
  Required,
  /// 必填且由正文自动算得（「检查」）。
  Auto,
  /// 可选（留空时整段省略）。
  Optional,
}

/// 第 `index` 个报头字段的状态；越界按必填处理（字段表恒非空）。
pub fn preamble_status(index: usize) -> PreambleStatus {
  match NTS_PREAMBLE_FIELDS.get(index).map(|&(_, _, status)| status) {
    Some("可选") => PreambleStatus::Optional,
    Some(status) if status.starts_with("必填（") => PreambleStatus::Auto,
    _ => PreambleStatus::Required,
  }
}

/// 报头字段按状态的计数（`required` 不含自动计算，`auto` 单列，`optional` 为可选）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PreambleCounts {
  pub required: usize,
  pub auto: usize,
  pub optional: usize,
}

/// 统计 [`NTS_PREAMBLE_FIELDS`] 的三态数量。
pub fn preamble_counts() -> PreambleCounts {
  let mut counts = PreambleCounts {
    required: 0,
    auto: 0,
    optional: 0,
  };
  for index in 0..NTS_PREAMBLE_FIELDS.len() {
    match preamble_status(index) {
      PreambleStatus::Required => counts.required += 1,
      PreambleStatus::Auto => counts.auto += 1,
      PreambleStatus::Optional => counts.optional += 1,
    }
  }
  counts
}

/// 优先级四行（E / P / W / R）的呈现色相，顺序同 [`PRECEDENCE_TABLE`]。
pub const PRECEDENCE_TONES: [&str; 4] = ["red", "gold", "blue", "muted"];

/// 一套报文格式的呈现元数据：对应 [`RADIOGRAM_CONCEPTS`] 的下标、编号与色相。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct FormatMeta {
  pub concept: usize,
  pub no: &'static str,
  pub tone: &'static str,
}

/// 两套并行的报文格式：NTS Radiogram 与 ICS-213。
pub const RADIOGRAM_FORMATS: [FormatMeta; 2] = [
  FormatMeta {
    concept: 0,
    no: "01",
    tone: "accent",
  },
  FormatMeta {
    concept: 5,
    no: "02",
    tone: "blue",
  },
];

/// ICS-213 字段的呈现元数据（与 [`ICS213_FIELDS`] 同序）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct IcsFieldMeta {
  /// 英文微标签（表单排版用）。
  pub en: &'static str,
  /// 是否整行（占两列）；否则半行（收发各半行）。
  pub full_width: bool,
  /// 是否加高（消息正文区）。
  pub tall: bool,
  /// 是否可选（事件名称）。
  pub optional: bool,
}

/// 8 个 ICS-213 字段的英文微标签与版面属性，顺序同 [`ICS213_FIELDS`]。
pub const ICS213_FIELD_META: [IcsFieldMeta; 8] = [
  IcsFieldMeta {
    en: "INCIDENT NAME",
    full_width: true,
    tall: false,
    optional: true,
  },
  IcsFieldMeta {
    en: "TO",
    full_width: false,
    tall: false,
    optional: false,
  },
  IcsFieldMeta {
    en: "FROM",
    full_width: false,
    tall: false,
    optional: false,
  },
  IcsFieldMeta {
    en: "SUBJECT",
    full_width: true,
    tall: false,
    optional: false,
  },
  IcsFieldMeta {
    en: "DATE / TIME",
    full_width: true,
    tall: false,
    optional: false,
  },
  IcsFieldMeta {
    en: "MESSAGE",
    full_width: true,
    tall: true,
    optional: false,
  },
  IcsFieldMeta {
    en: "APPROVED BY",
    full_width: true,
    tall: false,
    optional: false,
  },
  IcsFieldMeta {
    en: "REPLY",
    full_width: true,
    tall: false,
    optional: false,
  },
];

/// NTS 样例纸面四个区段的编号与英文微标（顺序即纸面顺序；BT 分隔行不编号）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AnatomyZone {
  pub no: &'static str,
  pub en: &'static str,
}

/// 样例四个区段：报头 / 地址 / 正文 / 签名。
pub const ANATOMY_ZONES: [AnatomyZone; 4] = [
  AnatomyZone {
    no: "01",
    en: "PREAMBLE",
  },
  AnatomyZone {
    no: "02",
    en: "ADDRESS",
  },
  AnatomyZone {
    no: "03",
    en: "TEXT",
  },
  AnatomyZone {
    no: "04",
    en: "SIGNATURE",
  },
];

/// 样例正文分组的类型（只用于解释「检查」怎么数）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SampleGroupKind {
  /// 纯字母词。
  Word,
  /// 单独出现的标点（句号写作 X）。
  Punctuation,
  /// 纯数字组。
  Digits,
}

/// 样例正文的一个组：原文 token 与类型。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SampleGroup {
  pub token: &'static str,
  pub kind: SampleGroupKind,
}

/// 样例正文 7 组：5 个词 + 句号 X + 数字组 73。
pub const SAMPLE_TEXT_GROUPS: [SampleGroup; 7] = [
  SampleGroup {
    token: "HAVE",
    kind: SampleGroupKind::Word,
  },
  SampleGroup {
    token: "FUN",
    kind: SampleGroupKind::Word,
  },
  SampleGroup {
    token: "AT",
    kind: SampleGroupKind::Word,
  },
  SampleGroup {
    token: "THE",
    kind: SampleGroupKind::Word,
  },
  SampleGroup {
    token: "MEETING",
    kind: SampleGroupKind::Word,
  },
  SampleGroup {
    token: "X",
    kind: SampleGroupKind::Punctuation,
  },
  SampleGroup {
    token: "73",
    kind: SampleGroupKind::Digits,
  },
];

/// 可选报头字段未用时的占位符。
pub const SAMPLE_EMPTY_SLOT: &str = "—";

/// 样例报文：用于读法演示，不是业务读数。
///
/// 正文取 [`SAMPLE_TEXT_GROUPS`] 的 7 个 token；「检查」由 [`NtsRadiogram::check`]
/// （即 `count_groups`）从正文数出，报头行经 [`NtsRadiogram::format`] 得到。
pub fn sample_radiogram() -> NtsRadiogram {
  let body = SAMPLE_TEXT_GROUPS
    .iter()
    .map(|group| group.token)
    .collect::<Vec<_>>()
    .join(" ");
  NtsRadiogram {
    number: "12".to_owned(),
    precedence: Precedence::Routine,
    hx: None,
    station: "W1AW".to_owned(),
    place: "NEWINGTON CT".to_owned(),
    time: None,
    date: "JAN 15".to_owned(),
    addressee: "JOHN SMITH".to_owned(),
    address: "123 MAIN ST".to_owned(),
    phone: None,
    body,
    signature: "ARRL HEADQUARTERS".to_owned(),
  }
}

/// 样例报文的报头行：`12 R W1AW 7 NEWINGTON CT JAN 15`。
pub fn sample_header_line() -> String {
  sample_radiogram()
    .format()
    .lines()
    .next()
    .unwrap_or_default()
    .to_owned()
}

/// 样例报头 8 个槽位的值（与 [`NTS_PREAMBLE_FIELDS`] 同序）。
///
/// 可选字段留空写 [`SAMPLE_EMPTY_SLOT`]；「检查」取 [`sample_radiogram`] 的 check 读数。
pub fn sample_preamble_values() -> [String; 8] {
  let msg = sample_radiogram();
  [
    msg.number.clone(),
    msg.precedence.code().to_owned(),
    SAMPLE_EMPTY_SLOT.to_owned(),
    msg.station.clone(),
    msg.check().to_string(),
    msg.place.clone(),
    SAMPLE_EMPTY_SLOT.to_owned(),
    msg.date.clone(),
  ]
}

/// 样例正文按类型统计的组数（检查算式的三个加数）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SampleGroupCounts {
  pub words: usize,
  pub punctuation: usize,
  pub digits: usize,
}

/// 统计 [`SAMPLE_TEXT_GROUPS`] 的词 / 标点 / 数字组数。
pub fn sample_group_counts() -> SampleGroupCounts {
  let mut counts = SampleGroupCounts {
    words: 0,
    punctuation: 0,
    digits: 0,
  };
  for group in SAMPLE_TEXT_GROUPS {
    match group.kind {
      SampleGroupKind::Word => counts.words += 1,
      SampleGroupKind::Punctuation => counts.punctuation += 1,
      SampleGroupKind::Digits => counts.digits += 1,
    }
  }
  counts
}

#[cfg(test)]
mod tests {
  use super::*;
  use std::collections::HashSet;

  #[test]
  fn radiogram_tables_are_populated() {
    assert_eq!(RADIOGRAM_CONCEPTS.len(), 6);
    assert_eq!(NTS_PREAMBLE_FIELDS.len(), 8);
    assert_eq!(PRECEDENCE_TABLE.len(), 4);
    assert_eq!(HX_TABLE.len(), 7);
    assert_eq!(ICS213_FIELDS.len(), 8);
    assert_eq!(RADIOGRAM_TIPS.len(), 4);
  }

  #[test]
  fn preamble_status_and_counts_follow_the_fields_table() {
    let counts = preamble_counts();
    assert_eq!(counts.required, 5);
    assert_eq!(counts.auto, 1);
    assert_eq!(counts.optional, 2);
    assert_eq!(
      counts.required + counts.auto + counts.optional,
      NTS_PREAMBLE_FIELDS.len()
    );
    assert_eq!(preamble_status(0), PreambleStatus::Required);
    assert_eq!(preamble_status(2), PreambleStatus::Optional);
    assert_eq!(preamble_status(4), PreambleStatus::Auto);
    assert_eq!(preamble_status(6), PreambleStatus::Optional);
    assert_eq!(preamble_status(7), PreambleStatus::Required);
    // 越界不 panic，按必填处理。
    assert_eq!(preamble_status(99), PreambleStatus::Required);
  }

  #[test]
  fn sample_message_is_derived_from_core_count_logic() {
    let msg = sample_radiogram();
    assert_eq!(msg.check(), SAMPLE_TEXT_GROUPS.len());
    assert_eq!(sample_header_line(), "12 R W1AW 7 NEWINGTON CT JAN 15");
    let values = sample_preamble_values();
    assert_eq!(
      values,
      ["12", "R", "—", "W1AW", "7", "NEWINGTON CT", "—", "JAN 15"]
    );
    assert_eq!(values[4], msg.check().to_string());
    assert_eq!(msg.addressee, "JOHN SMITH");
    assert_eq!(msg.address, "123 MAIN ST");
    assert_eq!(msg.signature, "ARRL HEADQUARTERS");
    assert_eq!(msg.body, "HAVE FUN AT THE MEETING X 73");
    let counts = sample_group_counts();
    assert_eq!(
      counts,
      SampleGroupCounts {
        words: 5,
        punctuation: 1,
        digits: 1,
      }
    );
    assert_eq!(
      counts.words + counts.punctuation + counts.digits,
      SAMPLE_TEXT_GROUPS.len()
    );
  }

  #[test]
  fn meta_lengths_match_the_source_tables() {
    assert_eq!(PREAMBLE_EN.len(), NTS_PREAMBLE_FIELDS.len());
    assert_eq!(PRECEDENCE_TONES.len(), PRECEDENCE_TABLE.len());
    assert_eq!(ICS213_FIELD_META.len(), ICS213_FIELDS.len());
    assert_eq!(RADIOGRAM_FORMATS.len(), 2);
    assert_eq!(ANATOMY_ZONES.len(), 4);
    assert_eq!(RADIOGRAM_FORMATS[0].concept, 0);
    assert_eq!(RADIOGRAM_FORMATS[1].concept, 5);
    assert_eq!(RADIOGRAM_FORMATS[0].no, "01");
    assert_eq!(RADIOGRAM_FORMATS[1].no, "02");
    let seen: HashSet<&str> = RADIOGRAM_FORMATS.iter().map(|meta| meta.tone).collect();
    assert_eq!(seen.len(), RADIOGRAM_FORMATS.len());
    // 两个格式元数据都指向概念表里的两套格式。
    assert_eq!(
      RADIOGRAM_CONCEPTS[RADIOGRAM_FORMATS[0].concept].0,
      "NTS Radiogram"
    );
    assert_eq!(
      RADIOGRAM_CONCEPTS[RADIOGRAM_FORMATS[1].concept].0,
      "ICS-213"
    );
    // ICS 只有「事件名称」可选，只有「消息」加高，收发两列各占半行。
    let mut originals = 0;
    for (index, meta) in ICS213_FIELD_META.iter().enumerate() {
      assert!(!meta.en.is_empty());
      if meta.optional {
        originals += 1;
        assert!(ICS213_FIELDS[index].1.contains("（可选）"));
      }
    }
    assert_eq!(originals, 1);
    assert!(ICS213_FIELD_META[0].optional);
    assert!(ICS213_FIELD_META[0].full_width);
    assert!(!ICS213_FIELD_META[1].full_width);
    assert!(!ICS213_FIELD_META[2].full_width);
    assert!(ICS213_FIELD_META[3..].iter().all(|meta| meta.full_width));
    assert_eq!(ICS213_FIELD_META.iter().filter(|meta| meta.tall).count(), 1);
    assert!(ICS213_FIELD_META[5].tall);
    // 四个区段编号 01→04、英文微标不重复。
    let nos: Vec<&str> = ANATOMY_ZONES.iter().map(|zone| zone.no).collect();
    assert_eq!(nos, ["01", "02", "03", "04"]);
    let ens: HashSet<&str> = ANATOMY_ZONES.iter().map(|zone| zone.en).collect();
    assert_eq!(ens.len(), ANATOMY_ZONES.len());
    // 报头英文微标签不重复。
    let en_set: HashSet<&str> = PREAMBLE_EN.iter().copied().collect();
    assert_eq!(en_set.len(), PREAMBLE_EN.len());
  }
}
