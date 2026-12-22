//! 频率协调：IARU 三区划分、协调层级、频率申请与干扰处理流程。
//!
//! 内容为通识整理，具体流程与波段划分以主管部门与 IARU 最新规定为准。
//!
//! 页面层用到的派生值也放在这里：三列表头、层级的呈现编号 / 短名 / scope / 职责、
//! 三条泳道的身份 / 阶段 / 色调与步骤表、计数与「B05 → C01」的交接点。它们都不改写
//! 9 条概念 / 5 层 / 6 行区际差异 / 4·5·4 步流程 / 5 条要点的原文。

/// 核心概念。
pub const COORDINATION_CONCEPTS: &[(&str, &str)] = &[
  (
    "频率协调",
    "在多个用户共用同一频段（尤其是 VHF/UHF 中继与信标）时，协商分配频率、亚音与覆盖，避免相互干扰的过程。",
  ),
  (
    "ITU 三区",
    "ITU《无线电规则》把全球划分为三个区域，各国的频率划分与业余波段规划随之不同，操作时以所在区为准。",
  ),
  (
    "波段规划",
    "官方或 IARU 对每一波段内各模式 / 带宽可用频段的规定；我国属 IARU 第三区。",
  ),
  (
    "干扰协调",
    "出现同频或邻频干扰时，通过协商调整频率、亚音、功率或天线方向来化解，而非单方面加大功率。",
  ),
  (
    "中继频率协调",
    "为中继台统筹分配收发频率对与亚音，是 VHF/UHF 频率协调中最常见的场景。",
  ),
  (
    "频谱管理三环节",
    "划分（把频段列入频率划分表）→ 分配（规定给一个或多个部门在指定区域使用）→ 指配（批准给具体电台使用），是频谱管理的通用流程。",
  ),
  (
    "ITU《无线电规则》",
    "全球频谱管理的根本文件，含频率划分表与编号脚注（如 5.282 卫星业余业务）；各国在此基础上制定国内划分。",
  ),
  (
    "频谱监测",
    "主管部门用固定 / 移动监测站测定频率占用、带宽、场强与调制特征，是查处非法设台与有害干扰的技术手段。",
  ),
  (
    "有害干扰判定",
    "判断干扰是否危及无线电导航、遇险通信等安全业务，以及是否超出 ITU 规定的保护比，据此决定处置优先级。",
  ),
];

/// 协调层级（自顶向下）。
pub const COORDINATION_TIERS: &[(&str, &str)] = &[
  (
    "ITU 国际电信联盟",
    "制定《无线电规则》，划分三大区域并分配全球频谱，是各层规则的源头。",
  ),
  (
    "IARU 国际业余无线电联盟",
    "在 ITU 框架内制定各区业余波段规划，代表爱好者协调国际事务。",
  ),
  (
    "国家主管部门",
    "各国政府无线电管理机构（我国为工业和信息化部及其无线电管理机构），负责频率划分、执照与执法。",
  ),
  (
    "全国性业余组织",
    "中国无线电协会业余无线电分会（CRAC）等，协助考试、题库与频率协调工作。",
  ),
  (
    "地方 / 中继协调组织",
    "协调本地区 VHF/UHF 中继频率、亚音与覆盖，受理邻频与互调干扰投诉。",
  ),
];

/// IARU 三个区域的波段差异：`(波段, 一区, 二区 / 三区)`。
pub const IARU_BAND_DIFFS: &[(&str, &str, &str)] = &[
  (
    "160m",
    "1.810–2.000（部分国家 1.810–1.850）",
    "二区 1.800–2.000；三区多为 1.800–2.000",
  ),
  ("80m", "3.500–3.800", "二区 3.500–4.000；三区 3.500–3.900"),
  ("40m", "7.000–7.200", "二区 7.000–7.300；三区 7.000–7.200"),
  (
    "6m",
    "50–52（多数国家受限或需协调）",
    "二区 50–54；三区各国不同",
  ),
  ("2m", "144–146", "一区 144–146；二区、三区 144–148"),
  ("70cm", "430–440", "二区 420–450；三区 430–440"),
];

/// 频率协调申请流程。
pub const COORDINATION_STEPS: &[(&str, &str)] = &[
  (
    "提出申请",
    "向当地频率协调组织或主管部门说明用途、拟用频率、功率、台址与预计覆盖范围。",
  ),
  (
    "冲突排查",
    "比对该频段已有的中继、信标与相邻频道，评估同频、邻频与互调干扰风险。",
  ),
  (
    "试运行",
    "按指定频率与亚音试运行，记录实际覆盖与干扰情况；必要时调整频率、功率或天线。",
  ),
  (
    "备案与公示",
    "通过后登记备案并向协调组织公示，便于其他台站避让，避免重复占用。",
  ),
];

/// 受干扰处理流程。
pub const INTERFERENCE_STEPS: &[(&str, &str)] = &[
  (
    "判断性质",
    "先区分是自身设备或天线问题，还是外来干扰；自查方法见「射频干扰排查」页。",
  ),
  (
    "记录证据",
    "记录起止时间（UTC）、频率、干扰样式、来向与音调特征，尽量录音留证。",
  ),
  (
    "自查电台",
    "检查本台发射是否超标、是否产生谐波与互调，排除「自己干扰自己」的可能。",
  ),
  (
    "联系协调方",
    "向受影响方或当地中继协调组织反映，协商调整频率、亚音或功率。",
  ),
  (
    "报主管部门",
    "协调无效或属非法占用时，向无线电管理部门投诉举报，并附上完整证据。",
  ),
];

/// 非法占用 / 有害干扰的查处流程（主管部门视角）。
pub const ENFORCEMENT_STEPS: &[(&str, &str)] = &[
  (
    "受理与登记",
    "受理投诉或由监测发现异常，登记频率、时间、地点与干扰样式。",
  ),
  (
    "监测测向",
    "用监测站测定频率、带宽与调制特征，必要时交叉测向定位发射源。",
  ),
  (
    "核实比对",
    "与频率数据库比对，判断是否合法设台、是否超标发射或占用无许可频段。",
  ),
  (
    "处理",
    "对合法台站责令整改或协调避让，对非法台站依法查处；危及安全业务时优先处置。",
  ),
];

/// 要点与提醒。
pub const COORDINATION_TIPS: &[&str] = &[
  "波段规划会随国际与国内规定更新，操作前以主管部门与 IARU 最新版本为准。",
  "跨区操作时以所持执照与当地规定为准，不要照搬其他区域的波段规划。",
  "中继台频率应预留足够的收发频差与亚音，避免与相邻中继产生互调。",
  "受干扰时先自查设备与天线，再走协调流程；完整的时间与录音证据是申诉的关键。",
  "本页为通识整理，不构成法律意见；具体流程请咨询当地无线电管理机构或业余组织。",
];

/// IARU 区际差异表的表头：`(波段, 一区, 二区 / 三区)` 三列。
pub const IARU_HEADERS: &[&str] = &["波段", "IARU 一区", "IARU 二区 / 三区"];

/// 协调层级的范围（国际 / 国家 / 地方），只用于节点与 scope chip 着色。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CoordScope {
  Intl,
  Nation,
  Local,
}

impl CoordScope {
  /// 与页面 `data-scope` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Intl => "intl",
      Self::Nation => "nation",
      Self::Local => "local",
    }
  }
}

/// 协调层级的呈现元数据：呈现编号、协调链短名、scope 与职责标签。
///
/// 短名、scope 与职责都取层级原文里的词；完整名称与说明仍在 [`COORDINATION_TIERS`]。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct CoordTierMeta {
  /// 呈现编号 `L0`–`L4`，不是官方层级号。
  pub no: &'static str,
  /// 协调链与层级行共用的短名。
  pub short: &'static str,
  /// scope：国际 / 国家 / 地方。
  pub scope: &'static str,
  pub scope_key: CoordScope,
  /// 职责标签（规则源头 / 区划 / 划分 · 执照 · 执法 / 考试 · 协调 / 频点 · 亚音 · 投诉）。
  pub role: &'static str,
}

/// 5 层协调层级的呈现元数据，与 [`COORDINATION_TIERS`] 下标一一对应。
pub const COORDINATION_TIER_META: [CoordTierMeta; 5] = [
  CoordTierMeta {
    no: "L0",
    short: "ITU",
    scope: "国际",
    scope_key: CoordScope::Intl,
    role: "规则源头",
  },
  CoordTierMeta {
    no: "L1",
    short: "IARU",
    scope: "国际",
    scope_key: CoordScope::Intl,
    role: "区划",
  },
  CoordTierMeta {
    no: "L2",
    short: "主管部门",
    scope: "国家",
    scope_key: CoordScope::Nation,
    role: "划分 · 执照 · 执法",
  },
  CoordTierMeta {
    no: "L3",
    short: "全国性组织",
    scope: "国家",
    scope_key: CoordScope::Nation,
    role: "考试 · 协调",
  },
  CoordTierMeta {
    no: "L4",
    short: "地方 / 中继",
    scope: "地方",
    scope_key: CoordScope::Local,
    role: "频点 · 亚音 · 投诉",
  },
];

/// 三条流程泳道的语义色：申请绿 / 受扰金 / 查处红。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CoordTone {
  Green,
  Gold,
  Red,
}

impl CoordTone {
  /// 与页面 `data-tone` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Green => "green",
      Self::Gold => "gold",
      Self::Red => "red",
    }
  }
}

/// 流程泳道的呈现元数据：并排定位标签（A / B / C）与身份 / 阶段。
///
/// 原节名走界面词条；这里只放并排对照用的定位标签与步骤表。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct CoordLane {
  /// 泳道字母 `A` / `B` / `C`。
  pub id: &'static str,
  /// 英文小标（各语言共用）。
  pub en: &'static str,
  /// 身份：设台方 / 受扰方 / 主管部门。
  pub who: &'static str,
  /// 阶段：设台前 / 遇扰时 / 监管视角。
  pub stage: &'static str,
  pub tone: CoordTone,
  /// 本泳道的步骤表（与原文步骤常量同一份切片）。
  pub steps: &'static [(&'static str, &'static str)],
}

/// 三条流程泳道：申请 → 受扰 → 查处。
pub const COORDINATION_LANES: [CoordLane; 3] = [
  CoordLane {
    id: "A",
    en: "APPLICATION",
    who: "设台方",
    stage: "设台前",
    tone: CoordTone::Green,
    steps: COORDINATION_STEPS,
  },
  CoordLane {
    id: "B",
    en: "INTERFERENCE",
    who: "受扰方",
    stage: "遇扰时",
    tone: CoordTone::Gold,
    steps: INTERFERENCE_STEPS,
  },
  CoordLane {
    id: "C",
    en: "ENFORCEMENT",
    who: "主管部门",
    stage: "监管视角",
    tone: CoordTone::Red,
    steps: ENFORCEMENT_STEPS,
  },
];

/// 核心概念条数。
#[must_use]
pub fn concept_count() -> usize {
  COORDINATION_CONCEPTS.len()
}

/// 协调层级数。
#[must_use]
pub fn tier_count() -> usize {
  COORDINATION_TIERS.len()
}

/// 区际差异表的波段行数。
#[must_use]
pub fn band_count() -> usize {
  IARU_BAND_DIFFS.len()
}

/// IARU 三区。
pub const IARU_REGION_COUNT: usize = 3;

/// IARU 区际差异表的区域数（一区 / 二区 / 三区，固定三区）。
#[must_use]
pub fn region_count() -> usize {
  IARU_REGION_COUNT
}

/// 三条流程的总步数（A + B + C）。
#[must_use]
pub fn flow_step_count() -> usize {
  COORDINATION_LANES.iter().map(|lane| lane.steps.len()).sum()
}

/// 要点拆成「操作提醒条数 / 边界条数」：最后一条是边界，其余是操作提醒。
#[must_use]
pub fn tip_split() -> (usize, usize) {
  let total = COORDINATION_TIPS.len();
  (total.saturating_sub(1), usize::from(total > 0))
}

/// 「受扰流程最后一步 → 查处流程第一步」的交接点。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct CoordHandoff {
  pub from_lane: &'static str,
  /// 1 起的步骤序号。
  pub from_step: usize,
  pub from_name: &'static str,
  pub to_lane: &'static str,
  pub to_step: usize,
  pub to_name: &'static str,
}

/// 取 B 泳道最后一步与 C 泳道第一步；任一泳道为空时返回 `None`。
#[must_use]
pub fn coordination_handoff() -> Option<CoordHandoff> {
  let from = COORDINATION_LANES.get(1)?;
  let to = COORDINATION_LANES.get(2)?;
  let from_last = from.steps.len().checked_sub(1)?;
  let (from_name, _) = *from.steps.get(from_last)?;
  let (to_name, _) = *to.steps.first()?;
  Some(CoordHandoff {
    from_lane: from.id,
    from_step: from_last + 1,
    from_name,
    to_lane: to.id,
    to_step: 1,
    to_name,
  })
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn coordination_data_populated() {
    assert!(COORDINATION_CONCEPTS.len() >= 4);
    assert!(COORDINATION_TIERS.len() >= 4);
    assert!(COORDINATION_STEPS.len() >= 4);
    assert!(INTERFERENCE_STEPS.len() >= 4);
    assert!(!COORDINATION_TIPS.is_empty());
  }

  #[test]
  fn band_diffs_cover_key_hf_and_vhf_bands() {
    assert!(IARU_BAND_DIFFS.len() >= 6);
    for band in ["160m", "80m", "40m", "6m", "2m", "70cm"] {
      assert!(
        IARU_BAND_DIFFS.iter().any(|(b, _, _)| *b == band),
        "缺少 {band} 的区际差异"
      );
    }
    // 每行三列都应有内容，便于表格渲染。
    for (band, r1, r23) in IARU_BAND_DIFFS {
      assert!(!band.is_empty() && !r1.is_empty() && !r23.is_empty());
    }
  }

  #[test]
  fn tier_meta_matches_the_five_tiers() {
    assert_eq!(COORDINATION_TIER_META.len(), COORDINATION_TIERS.len());
    assert_eq!(
      COORDINATION_TIER_META.map(|meta| meta.no),
      ["L0", "L1", "L2", "L3", "L4"]
    );
    assert_eq!(
      COORDINATION_TIER_META.map(|meta| meta.scope_key),
      [
        CoordScope::Intl,
        CoordScope::Intl,
        CoordScope::Nation,
        CoordScope::Nation,
        CoordScope::Local,
      ]
    );
    for meta in COORDINATION_TIER_META {
      assert!(!meta.short.is_empty());
      assert!(!meta.scope.is_empty());
      assert!(!meta.role.is_empty());
      assert!(!meta.scope_key.as_str().is_empty());
    }
  }

  #[test]
  fn lanes_match_the_three_flow_tables() {
    assert_eq!(COORDINATION_LANES.len(), 3);
    assert_eq!(COORDINATION_LANES.map(|lane| lane.id), ["A", "B", "C"]);
    assert_eq!(
      COORDINATION_LANES.map(|lane| lane.tone.as_str()),
      ["green", "gold", "red"]
    );
    assert_eq!(COORDINATION_LANES[0].steps, COORDINATION_STEPS);
    assert_eq!(COORDINATION_LANES[1].steps, INTERFERENCE_STEPS);
    assert_eq!(COORDINATION_LANES[2].steps, ENFORCEMENT_STEPS);
    for lane in COORDINATION_LANES {
      assert!(!lane.en.is_empty() && !lane.who.is_empty() && !lane.stage.is_empty());
      assert!(!lane.steps.is_empty());
    }
  }

  #[test]
  fn counts_derive_from_the_core_tables() {
    assert_eq!(concept_count(), 9);
    assert_eq!(tier_count(), 5);
    assert_eq!(band_count(), 6);
    assert_eq!(region_count(), 3);
    assert_eq!(COORDINATION_LANES.len(), 3);
    assert_eq!(flow_step_count(), 13);
    assert_eq!(COORDINATION_LANES[0].steps.len(), 4);
    assert_eq!(COORDINATION_LANES[1].steps.len(), 5);
    assert_eq!(COORDINATION_LANES[2].steps.len(), 4);
    assert_eq!(tip_split(), (4, 1));
    assert_eq!(IARU_HEADERS.len(), 3);
  }

  #[test]
  fn handoff_connects_last_interference_to_first_enforcement() {
    let handoff = coordination_handoff().expect("三条流程应有交接点");
    assert_eq!(handoff.from_lane, "B");
    assert_eq!(handoff.from_step, INTERFERENCE_STEPS.len());
    assert_eq!(handoff.from_name, "报主管部门");
    assert_eq!(handoff.to_lane, "C");
    assert_eq!(handoff.to_step, 1);
    assert_eq!(handoff.to_name, "受理与登记");
  }

  #[test]
  fn band_diff_read_claims_hold() {
    let both: Vec<&str> = IARU_BAND_DIFFS
      .iter()
      .filter(|(_, r1, r23)| r1.contains("多数国家受限或需协调") && r23.contains("三区各国不同"))
      .map(|(band, _, _)| *band)
      .collect();
    assert_eq!(both, vec!["6m"]);
    let (_, r1, r23) = IARU_BAND_DIFFS
      .iter()
      .find(|(band, _, _)| *band == "2m")
      .expect("IARU 区际差异应包含 2m");
    assert!(r1.contains("144–146"));
    assert!(r23.contains("144–146") && r23.contains("144–148"));
  }
}
