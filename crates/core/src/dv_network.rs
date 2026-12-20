//! 数字语音组网：D-STAR、DMR 与 C4FM 的联网架构。

/// 主要网络。
pub const DV_NETWORKS: &[(&str, &str, &str)] = &[
  (
    "D-STAR",
    "Icom",
    "通过网关与反射器（Reflector）实现全球联网。",
  ),
  (
    "DMR",
    "多厂商",
    "BrandMeister、DMR-MARC 等网络，按时隙与通话组路由。",
  ),
  (
    "System Fusion",
    "Yaesu",
    "WIRES-X 网络，支持房间与节点互联。",
  ),
  ("FreeDMR", "开源", "开源 DMR 网络，可与多协议桥接。"),
];

/// 接入要点。
pub const DV_NETWORK_TIPS: &[&str] = &[
  "DMR 需配置色码、时隙与通话组，匹配当地中继设置。",
  "D-STAR 反射器/网关的模块字母（A / B / C）通常对应频段：A=23cm、B=70cm、C=2m。",
  "WIRES-X 按房间号加入，支持跨洲语音与数据传输。",
  "遵守当地中继的使用规范，避免长时间占用通话组。",
];

/// 模拟中继联网（语音网关）：把普通调频中继或单台接到互联网。
///
/// 与上面的数字语音网络分开列：这三套走的是**模拟语音**，不涉及声码器与通话组，
/// 但对国内火腿来说，「中继以外怎么通」最常见的答案就是它们。
pub const ANALOG_LINKS: &[(&str, &str, &str)] = &[
  (
    "EchoLink",
    "业余 VoIP",
    "用呼号验证后把本地中继或单台接入互联网；节点分 -L（链路）、-R（中继）、-E（用户）三种身份。",
  ),
  (
    "IRLP",
    "业余 VoIP",
    "基于 Linux 节点与控制板的联网方案，用 DTMF 指令连接远端节点；节点号由节点持有者维护。",
  ),
  (
    "AllStar Link",
    "开源",
    "基于 Asterisk 的开源语音联网，节点之间可互联，也常用于把模拟中继接进其他网络。",
  ),
];

/// 模拟联网的接入要点。
pub const ANALOG_LINK_TIPS: &[&str] = &[
  "联网语音进入本地中继后仍然占用本地频率：先听再做，别把网关当成自己的专用频道。",
  "EchoLink 需要呼号验证；-L / -R 节点由持有者申请与维护，普通用户用 -E 或直接连 -R。",
  "IRLP 的 DTMF 指令与节点号由节点持有者设定，连接前先查当地节点的说明。",
  "语音质量取决于两端网络，丢包时听起来像「断续」，不是你的电台出了故障。",
  "跨境联网要留意当地规定：有些国家要求现场有本地控制操作员。",
];

/// DMR 机理速查：时隙、色码与 Tier 分级。
pub const DMR_BASICS: &[(&str, &str)] = &[
  (
    "TDMA 时隙",
    "DMR 的 TDMA 帧长为 60 ms，分为两个各 30 ms 的时隙（Slot 1 / Slot 2）。两组用户可分别使用一个时隙，在同一条 12.5 kHz 信道上同时通话。",
  ),
  (
    "色码 Color Code",
    "0–15 共 16 个值，作用类似 PL 亚音：只有色码匹配的中继/台站才会解出你的信号，用于区分同一频率上的不同网络。",
  ),
  (
    "通话组与私有呼叫",
    "每个时隙上再按「通话组 Talkgroup」或单呼地址路由：同一中继的两组用户可以互不干扰地各自通话。",
  ),
  (
    "Tier I",
    "免执照直频：446MHz 免许可频段设备，无中继、不联网（与独立标准 dPMR 不是一回事）。",
  ),
  (
    "Tier II",
    "业余与商用最常用的中继/直频模式，TDMA 两时隙，可与 IP 骨干（BrandMeister 等）互连。",
  ),
  (
    "Tier III",
    "集群调度系统，带控制信道的 trunking 架构，商用为主，业余较少用。",
  ),
];

/// `DMR_BASICS` 前 3 条是机理（时隙 / 色码 / 通话组），后 3 条是 Tier 分级。
pub const DMR_MECHANICS_COUNT: usize = 3;

/// DMR 机理：`DMR_BASICS` 的前半段（术语 / 说明）。
#[must_use]
pub fn dmr_mechanics() -> &'static [(&'static str, &'static str)] {
  &DMR_BASICS[..DMR_MECHANICS_COUNT]
}

/// DMR 的 Tier 分级：`DMR_BASICS` 的后半段（Tier 名 / 说明）。
#[must_use]
pub fn dmr_tiers() -> &'static [(&'static str, &'static str)] {
  &DMR_BASICS[DMR_MECHANICS_COUNT..]
}

/// 两族分列条的两段宽度百分比（按条数派生，保留两位小数）。
///
/// 合计为 0 时返回 `(0.0, 0.0)`：页面只展示比例，不在视图层重复算一遍。
#[must_use]
pub fn family_split_pct(digital: usize, analog: usize) -> (f64, f64) {
  let total = digital + analog;
  if total == 0 {
    return (0.0, 0.0);
  }
  let pct = |part: usize| (part as f64 * 10_000.0 / total as f64).round() / 100.0;
  (pct(digital), pct(analog))
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn dv_network_data_populated() {
    assert!(DV_NETWORKS.len() >= 4);
    assert!(!DV_NETWORK_TIPS.is_empty());
  }

  #[test]
  fn analog_linking_is_separate_from_digital_networks() {
    assert_eq!(ANALOG_LINKS.len(), 3);
    assert!(!ANALOG_LINK_TIPS.is_empty());
    // 数字语音与模拟联网是两套东西，条目名不能混在一起。
    for (name, _, _) in ANALOG_LINKS {
      assert!(
        !DV_NETWORKS.iter().any(|(n, _, _)| n == name),
        "{name} 不该同时出现在数字网络表里"
      );
    }
  }

  #[test]
  fn tdma_description_distinguishes_frame_and_slot_durations() {
    // ETSI TS 102 361-1 §10.2.3.0：30 ms 是单个时隙的长度，不是帧长。
    let description = dmr_mechanics()[0].1;
    assert!(description.contains("帧长为 60 ms"));
    assert!(description.contains("两个各 30 ms 的时隙"));
  }

  #[test]
  fn dmr_basics_splits_into_mechanics_and_tiers() {
    let mechanics = dmr_mechanics();
    let tiers = dmr_tiers();
    assert_eq!(mechanics.len(), DMR_MECHANICS_COUNT);
    assert_eq!(tiers.len(), DMR_BASICS.len() - DMR_MECHANICS_COUNT);
    assert_eq!(mechanics[0].0, "TDMA 时隙");
    assert_eq!(mechanics[2].0, "通话组与私有呼叫");
    assert_eq!(tiers[0].0, "Tier I");
    assert_eq!(tiers[1].0, "Tier II");
    assert_eq!(tiers[2].0, "Tier III");
    let joined: Vec<(&str, &str)> = mechanics.iter().chain(tiers).copied().collect();
    assert_eq!(joined, DMR_BASICS);
  }

  #[test]
  fn family_split_pct_rounds_to_two_decimals() {
    let (digital, analog) = family_split_pct(DV_NETWORKS.len(), ANALOG_LINKS.len());
    assert_eq!(format!("{digital:.2}"), "57.14");
    assert_eq!(format!("{analog:.2}"), "42.86");
    assert_eq!(family_split_pct(0, 0), (0.0, 0.0));
  }
}
