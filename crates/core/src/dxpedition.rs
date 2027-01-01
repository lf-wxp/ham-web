//! DX 远征（DXpedition）：稀有 DXCC 实体远征队的组织与参与。

/// 核心概念。
pub const DXPED_CONCEPTS: &[(&str, &str)] = &[
  (
    "DXpedition",
    "组织团队前往稀有或无人 DXCC 实体临时设台，满足全球通联需求。",
  ),
  (
    "稀有度",
    "按每年活跃台数量划分 Most Wanted，越稀有追台越热烈。",
  ),
  (
    "团队配置",
    "多名操作员、多台设备、多个波段/模式同时工作，昼夜轮班。",
  ),
  ("经费来源", "基金会赞助、个人募捐，以及 OQRS 通联确认费用。"),
  (
    "日志上传",
    "远征期间或结束上传 Club Log 与 LoTW，供全球核对确认。",
  ),
];

/// 追远征台要点。
pub const DXPED_TIPS: &[&str] = &[
  "提前在 DX Cluster 与公告板了解远征时间与频率计划。",
  "严格遵守 split 规则，只在其指定收听频率呼叫。",
  "远征台常按分区、前缀或大洲点名，耐心等待轮到你。",
  "通过 OQRS 直接请求 QSL 卡，或等待 LoTW 上传确认。",
  "不制造干扰：重复呼叫、在错误频率发射只会拖慢全场。",
];

/// 核心概念（D1–D5）的呈现元数据：档案编号、英文代号、英文副名、摘词、色相、
/// 关系图型与宽卡标记。
///
/// 顺序同 [`DXPED_CONCEPTS`]；摘词只从原文截词，不新增呼号、日期、频率或实体名。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct DxpeditionConceptMeta {
  pub no: &'static str,
  pub code: &'static str,
  pub en: &'static str,
  pub key: &'static str,
  pub tone: &'static str,
  pub fig: &'static str,
  pub wide: bool,
}

/// 5 条核心概念的档案元数据：D1 宽卡（MISSION），D2–D5 2×2。
pub const DXPED_CONCEPT_META: [DxpeditionConceptMeta; 5] = [
  DxpeditionConceptMeta {
    no: "D1",
    code: "MISSION",
    en: "DXPEDITION",
    key: "临时设台 · 满足全球需求",
    tone: "accent",
    fig: "route",
    wide: true,
  },
  DxpeditionConceptMeta {
    no: "D2",
    code: "RARITY",
    en: "MOST WANTED",
    key: "按活跃台数量 · 越稀有越热",
    tone: "gold",
    fig: "rarity",
    wide: false,
  },
  DxpeditionConceptMeta {
    no: "D3",
    code: "CREW",
    en: "TEAM SETUP",
    key: "多人 · 多机 · 多波段 · 轮班",
    tone: "blue",
    fig: "crew",
    wide: false,
  },
  DxpeditionConceptMeta {
    no: "D4",
    code: "FUNDING",
    en: "FUNDING",
    key: "赞助 · 募捐 · OQRS",
    tone: "green",
    fig: "fund",
    wide: false,
  },
  DxpeditionConceptMeta {
    no: "D5",
    code: "LOG",
    en: "LOG UPLOAD",
    key: "Club Log · LoTW · 全球核对",
    tone: "violet",
    fig: "log",
    wide: false,
  },
];

/// 追台规程（01–05）的呈现元数据：编号、英文代号、阶段、短名、色相与摘词标签。
///
/// 顺序同 [`DXPED_TIPS`]；阶段、短名与摘词标签都从原句截词，不引入新的事实。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct DxpeditionTipMeta {
  pub no: &'static str,
  pub code: &'static str,
  pub phase: &'static str,
  pub short: &'static str,
  pub tone: &'static str,
  pub chips: &'static [&'static str],
}

/// 5 条追台要点的五步规程元数据（情报 → 纪律 → 轮候 → 确认 → 禁则）。
pub const DXPED_TIP_META: [DxpeditionTipMeta; 5] = [
  DxpeditionTipMeta {
    no: "01",
    code: "INTEL",
    phase: "出发前",
    short: "先读情报",
    tone: "blue",
    chips: &["DX Cluster", "公告板", "时间", "频率"],
  },
  DxpeditionTipMeta {
    no: "02",
    code: "SPLIT",
    phase: "呼叫时",
    short: "守住 split",
    tone: "accent",
    chips: &["split", "指定收听", "不占用发射频"],
  },
  DxpeditionTipMeta {
    no: "03",
    code: "QUEUE",
    phase: "轮候",
    short: "等点名",
    tone: "gold",
    chips: &["分区", "前缀", "大洲", "耐心"],
  },
  DxpeditionTipMeta {
    no: "04",
    code: "CONFIRM",
    phase: "收尾",
    short: "走确认",
    tone: "green",
    chips: &["OQRS", "QSL 卡", "LoTW"],
  },
  DxpeditionTipMeta {
    no: "05",
    code: "SILENCE",
    phase: "全程",
    short: "不制造干扰",
    tone: "violet",
    chips: &["重复呼叫", "错误频率", "干扰"],
  },
];

/// 页头「远征条」的一行摘要：等宽标签、摘词与色相。
///
/// 四行都是 D1–D5 原文的摘词，不是实时读数。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct DxpeditionStripRow {
  pub label: &'static str,
  pub text: &'static str,
  pub tone: &'static str,
}

/// 远征条 WHY / CREW / FUND / LOG 四行（色相只标分区）。
pub const DXPED_STRIP_ROWS: [DxpeditionStripRow; 4] = [
  DxpeditionStripRow {
    label: "WHY",
    text: "Most Wanted · 越稀有越热",
    tone: "gold",
  },
  DxpeditionStripRow {
    label: "CREW",
    text: "多操作员 · 多设备 · 多波段 · 轮班",
    tone: "blue",
  },
  DxpeditionStripRow {
    label: "FUND",
    text: "赞助 · 募捐 · OQRS",
    tone: "green",
  },
  DxpeditionStripRow {
    label: "LOG",
    text: "Club Log · LoTW",
    tone: "violet",
  },
];

/// 核心概念数（取自 [`DXPED_CONCEPTS`] 长度）。
pub fn dxped_concept_count() -> usize {
  DXPED_CONCEPTS.len()
}

/// 追台要点数（取自 [`DXPED_TIPS`] 长度）。
pub fn dxped_tip_count() -> usize {
  DXPED_TIPS.len()
}

/// 正文段数：每条概念含术语与说明两段，每条要点一段（5 × 2 + 5 = 15）。
pub fn dxped_segment_count() -> usize {
  DXPED_CONCEPTS.len() * 2 + DXPED_TIPS.len()
}

/// 站内搜索条目数：每条概念一条、每条要点一条（5 + 5 = 10）。
pub fn dxped_search_count() -> usize {
  DXPED_CONCEPTS.len() + DXPED_TIPS.len()
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn dxpedition_data_populated() {
    assert!(DXPED_CONCEPTS.len() >= 4);
    assert!(!DXPED_TIPS.is_empty());
  }

  #[test]
  fn concept_meta_matches_concepts() {
    assert_eq!(DXPED_CONCEPT_META.len(), DXPED_CONCEPTS.len());
    for (index, meta) in DXPED_CONCEPT_META.iter().enumerate() {
      assert_eq!(meta.no, format!("D{}", index + 1));
      assert!(!meta.code.trim().is_empty());
      assert!(!meta.en.trim().is_empty());
      assert!(!meta.tone.trim().is_empty());
      assert!(!meta.fig.trim().is_empty());
    }
    assert!(DXPED_CONCEPT_META[0].wide);
    assert!(DXPED_CONCEPT_META[1..].iter().all(|meta| !meta.wide));
    let figs: Vec<&str> = DXPED_CONCEPT_META.iter().map(|meta| meta.fig).collect();
    assert_eq!(figs, ["route", "rarity", "crew", "fund", "log"]);
    let tones: Vec<&str> = DXPED_CONCEPT_META.iter().map(|meta| meta.tone).collect();
    assert_eq!(tones, ["accent", "gold", "blue", "green", "violet"]);
  }

  #[test]
  fn tip_meta_matches_tips() {
    assert_eq!(DXPED_TIP_META.len(), DXPED_TIPS.len());
    for (index, meta) in DXPED_TIP_META.iter().enumerate() {
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert!(!meta.code.trim().is_empty());
      assert!(!meta.phase.trim().is_empty());
      assert!(!meta.short.trim().is_empty());
      assert!(!meta.tone.trim().is_empty());
      assert!(!meta.chips.is_empty());
      assert!(meta.chips.iter().all(|chip| !chip.trim().is_empty()));
    }
    let codes: Vec<&str> = DXPED_TIP_META.iter().map(|meta| meta.code).collect();
    assert_eq!(codes, ["INTEL", "SPLIT", "QUEUE", "CONFIRM", "SILENCE"]);
    let phases: Vec<&str> = DXPED_TIP_META.iter().map(|meta| meta.phase).collect();
    assert_eq!(phases, ["出发前", "呼叫时", "轮候", "收尾", "全程"]);
  }

  #[test]
  fn strip_rows_follow_concepts() {
    assert_eq!(DXPED_STRIP_ROWS.len(), 4);
    let labels: Vec<&str> = DXPED_STRIP_ROWS.iter().map(|row| row.label).collect();
    assert_eq!(labels, ["WHY", "CREW", "FUND", "LOG"]);
    let tones: Vec<&str> = DXPED_STRIP_ROWS.iter().map(|row| row.tone).collect();
    assert_eq!(tones, ["gold", "blue", "green", "violet"]);
    assert!(
      DXPED_STRIP_ROWS
        .iter()
        .all(|row| !row.text.trim().is_empty())
    );
  }

  #[test]
  fn counts_follow_source_rows() {
    assert_eq!(dxped_concept_count(), 5);
    assert_eq!(dxped_tip_count(), 5);
    assert_eq!(dxped_segment_count(), 15);
    assert_eq!(dxped_search_count(), 10);
  }
}
