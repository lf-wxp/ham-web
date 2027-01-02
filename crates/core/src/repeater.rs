//! 中继台与数字网关：中继台原理、数字中继、热点与互联网网关。
//!
//! 页面呈现用的派生元数据（原理形状、接入 chips、身份标签、数字族链路）也收在这里，
//! 与三组常量并列、共享单元测试；界面只负责排版。

/// RepeaterBook 查询响应的服务端缓存天数（`crates/server/src/repeaters.rs` 共用）。
pub const QUERY_CACHE_DAYS: u64 = 7;

/// 单次查询最多返回的中继台条数（服务端与页面说明共用）。
pub const QUERY_MAX_RESULTS: usize = 500;

/// 中继台概念。
pub const REPEATER_CONCEPTS: &[(&str, &str)] = &[
  (
    "异频中继",
    "中继台用上行频率接收、下行频率发射，同时转发，扩大覆盖。",
  ),
  ("频差", "上下行频率之差：VHF 通常 0.6MHz，UHF 通常 5MHz。"),
  (
    "亚音 CTCSS",
    "发射时叠加亚音频，只有带匹配亚音的台才能打开中继，避免误触发。",
  ),
  ("回波", "中继台发射时会回传自身信号，用于确认是否打开中继。"),
];

/// 与 [`REPEATER_CONCEPTS`] 一一对应的原理示意形状（只表示语义：双向转发 / 两段频差 /
/// 亚音闸门 / 回传；页面把它渲染成 `aria-hidden` 的图形）。
pub const PRINCIPLE_SHAPES: [&str; 4] = ["duplex", "offset", "tone", "echo"];

/// 数字中继与网关。
pub const DIGITAL_GATEWAYS: &[(&str, &str, &str)] = &[
  (
    "D-STAR",
    "DV 数字语音",
    "日本 ICOM 主导，支持互联网网关全球互联。",
  ),
  (
    "DMR",
    "TDMA 数字语音",
    "双时隙、色码与通话组，商业与业余广泛使用。",
  ),
  ("C4FM", "Fusion 数字语音", "日本八重洲主导，兼容模拟 FM。"),
  (
    "Hotspot",
    "MMDVM/Pi-Star 热点",
    "连接互联网网关的小型个人接入点，无需本地中继。",
  ),
];

/// 数字中继的「接入」标签（顺序同 [`DIGITAL_GATEWAYS`]，取自各自说明，不新增数据字段）。
pub const DIGITAL_ACCESS: [&[&str]; 4] = [
  &["互联网网关", "全球互联"],
  &["双时隙", "色码", "通话组"],
  &["兼容模拟 FM"],
  &["个人接入点", "无需本地中继"],
];

/// 互联网语音网关（VoIP）。
pub const INTERNET_GATEWAYS: &[(&str, &str)] = &[
  (
    "EchoLink",
    "把电台经互联网互联，可用电脑/手机接入远地中继或会议。",
  ),
  ("IRLP", "互联网无线电连接项目，连接各地中继台，需先听再发。"),
  (
    "AllStar",
    "开源 Asterisk 语音网关，支持自建节点与链路互联。",
  ),
];

/// 互联网语音网关的「身份」标签（顺序同 [`INTERNET_GATEWAYS`]，取自各自说明）。
pub const INTERNET_TAGS: [&[&str]; 3] = [
  &["电脑 / 手机接入", "远地中继或会议"],
  &["先听再发"],
  &["开源 Asterisk", "自建节点", "链路互联"],
];

/// 数字族的四跳链路：每跳「名称 + 进入这一跳的连接介质」（第 1 跳为空）。
/// 只表示「射频进、IP 出」的相对位置；Hotspot 把第 2 跳换成本机热点。
pub const DIGITAL_CHAIN: [(&str, &str); 4] = [
  ("电台", ""),
  ("数字中继 / 热点", "RF"),
  ("互联网网关", "IP"),
  ("远端台站", "IP"),
];

/// 数字族链路的载荷说明。
pub const DIGITAL_CHAIN_PAYLOAD: &str = "数字语音 · 协议要匹配";

/// 数字中继里属于热点的条数（按协议字段含「热点」判定）。当前只有 Hotspot 一条。
#[must_use]
pub fn digital_hotspot_count() -> usize {
  DIGITAL_GATEWAYS
    .iter()
    .filter(|(_, kind, _)| kind.contains("热点"))
    .count()
}

/// 数字中继里按协议工作的条数（总数减热点）。
#[must_use]
pub fn digital_protocol_count() -> usize {
  DIGITAL_GATEWAYS.len() - digital_hotspot_count()
}

/// 协议徽标的色调（设计板约定：TDMA 蓝、热点金、其余中性）。
///
/// 按 `kind` 文本判定，与 [`digital_hotspot_count`] 一样从表里的协议字段派生；
/// 不按行下标写死，表顺序调整时不会错色。
#[must_use]
pub fn digital_kind_tone(kind: &str) -> &'static str {
  if kind.contains("热点") {
    "gold"
  } else if kind.contains("TDMA") {
    "blue"
  } else {
    ""
  }
}

/// 呼号或城市是否命中查询词（包含匹配、不区分大小写；空查询命中全部）。
#[must_use]
pub fn matches_filter(callsign: &str, city: &str, query: &str) -> bool {
  let q = query.trim().to_ascii_uppercase();
  q.is_empty()
    || callsign.to_ascii_uppercase().contains(&q)
    || city.to_ascii_uppercase().contains(&q)
}

/// 导出文件名里的国家 slug：只留 ASCII 字母数字（转小写），其余折成 `-` 并去掉首尾；
/// 一个字母数字都没有时回落 `repeaters`。
#[must_use]
pub fn file_slug(country: &str) -> String {
  let slug: String = country
    .trim()
    .chars()
    .map(|c| {
      if c.is_ascii_alphanumeric() {
        c.to_ascii_lowercase()
      } else {
        '-'
      }
    })
    .collect();
  let slug = slug.trim_matches('-');
  if slug.is_empty() {
    "repeaters".to_owned()
  } else {
    slug.to_owned()
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn repeater_data_populated() {
    assert_eq!(REPEATER_CONCEPTS.len(), 4);
    assert_eq!(DIGITAL_GATEWAYS.len(), 4);
    assert_eq!(INTERNET_GATEWAYS.len(), 3);
    assert_eq!(PRINCIPLE_SHAPES.len(), REPEATER_CONCEPTS.len());
    assert_eq!(DIGITAL_ACCESS.len(), DIGITAL_GATEWAYS.len());
    assert_eq!(INTERNET_TAGS.len(), INTERNET_GATEWAYS.len());
  }

  #[test]
  fn access_and_tags_are_derived_from_descriptions() {
    for ((_, _, desc), chips) in DIGITAL_GATEWAYS.iter().zip(DIGITAL_ACCESS) {
      assert!(!chips.is_empty());
      for chip in chips {
        // 标签是说明里的词（「/」两侧的空格不算），不凭空造字段。
        let compact = chip.replace(' ', "");
        let haystack = desc.replace(' ', "");
        assert!(
          haystack.contains(&compact),
          "chip {chip:?} not in description {desc:?}"
        );
      }
    }
    for ((_, desc), tags) in INTERNET_GATEWAYS.iter().zip(INTERNET_TAGS) {
      assert!(!tags.is_empty());
      for tag in tags {
        let compact = tag.replace(' ', "");
        let haystack = desc.replace(' ', "");
        assert!(
          haystack.contains(&compact),
          "tag {tag:?} not in description {desc:?}"
        );
      }
    }
  }

  #[test]
  fn digital_chain_and_counts_match_the_tables() {
    assert_eq!(DIGITAL_CHAIN.len(), 4);
    assert!(DIGITAL_CHAIN[0].1.is_empty());
    assert!(DIGITAL_CHAIN[1..].iter().all(|(_, link)| !link.is_empty()));
    assert!(!DIGITAL_CHAIN_PAYLOAD.is_empty());
    assert_eq!(digital_hotspot_count(), 1);
    assert_eq!(digital_protocol_count(), 3);
    assert_eq!(
      digital_protocol_count() + digital_hotspot_count(),
      DIGITAL_GATEWAYS.len()
    );
  }

  #[test]
  fn kind_tones_follow_the_protocol_fields() {
    let tones: Vec<&str> = DIGITAL_GATEWAYS
      .iter()
      .map(|(_, kind, _)| digital_kind_tone(kind))
      .collect();
    assert_eq!(tones, vec!["", "blue", "", "gold"]);
    assert_eq!(digital_kind_tone("TDMA 数字语音"), "blue");
    assert_eq!(digital_kind_tone("MMDVM/Pi-Star 热点"), "gold");
    assert_eq!(digital_kind_tone("DV 数字语音"), "");
  }

  #[test]
  fn filter_is_case_insensitive_and_trimmed() {
    assert!(matches_filter("BR1BJ", "Beijing", ""));
    assert!(matches_filter("BR1BJ", "Beijing", "  "));
    assert!(matches_filter("BR1BJ", "Beijing", " br1 "));
    assert!(matches_filter("BR1BJ", "Beijing", "BEIJ"));
    assert!(!matches_filter("BR1BJ", "Beijing", "shanghai"));
    assert!(matches_filter("BR1BJ", "Beijing", " Beijing "));
    assert!(!matches_filter("BR1BJ", "Beijing", "  shanghai  "));
  }

  #[test]
  fn file_slug_only_keeps_ascii_alphanumerics() {
    assert_eq!(file_slug("China"), "china");
    assert_eq!(file_slug("United States"), "united-states");
    assert_eq!(file_slug("  Japan  "), "japan");
    assert_eq!(file_slug("中国"), "repeaters");
    assert_eq!(file_slug(""), "repeaters");
  }

  #[test]
  fn query_limits_are_positive() {
    assert_eq!(QUERY_CACHE_DAYS, 7);
    assert_eq!(QUERY_MAX_RESULTS, 500);
  }
}
