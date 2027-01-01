//! DX 通联技巧：分裂操作、DX 窗口、pileup 礼仪与稀有台追逐。

/// 核心概念。
pub const DX_CONCEPTS: &[(&str, &str)] = &[
  (
    "分裂操作 Split",
    "DX 电台在 A 频率收听、B 频率发射，避免互相干扰，是追 DX 的基本功。",
  ),
  (
    "收听间隙 Listening up",
    "DX 台指定在发射频率上方 1–10 kHz 收听，需把发射频率设到其收听频率。",
  ),
  (
    "DX 窗口",
    "各波段专供 DX 台发射、本地台守听的约定频段（如 20m 14.190–14.200）。",
  ),
  (
    "Pileup",
    "大量电台同时呼叫稀有台形成的堆积，需遵守礼仪、耐心守听。",
  ),
];

/// 追台要点。
pub const DX_TIPS: &[&str] = &[
  "先守听，弄清 DX 台的收听频率（split 方向）再呼叫，不要在其发射频率上呼叫。",
  "只报自己呼号，简洁重复 1–2 次即可，避免冗长。",
  "被点到才发射，未点到勿反复呼叫，避免制造干扰。",
  "稀有台按分区/前缀点名时，耐心等待轮到你的分区。",
];

/// 核心概念的呈现元数据：编号、英文微标、读法键、色相、迷你字形与通道标签。
///
/// 顺序同 [`DX_CONCEPTS`]；读法键只摘原文里的词与数字。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct DxConceptMeta {
  pub no: &'static str,
  pub en: &'static str,
  pub key: &'static str,
  pub tone: &'static str,
  pub kind: &'static str,
  pub tag: &'static str,
}

/// 4 条核心概念的通道元数据。
pub const DX_CONCEPT_META: [DxConceptMeta; 4] = [
  DxConceptMeta {
    no: "01",
    en: "SPLIT OPERATION",
    key: "A 听 · B 发",
    tone: "blue",
    kind: "split",
    tag: "A / B",
  },
  DxConceptMeta {
    no: "02",
    en: "LISTENING UP",
    key: "UP 1–10 kHz",
    tone: "gold",
    kind: "up",
    tag: "UP",
  },
  DxConceptMeta {
    no: "03",
    en: "DX WINDOW",
    key: "20m 14.190–14.200",
    tone: "accent",
    kind: "window",
    tag: "20m",
  },
  DxConceptMeta {
    no: "04",
    en: "PILEUP",
    key: "同时呼叫 · 耐心守听",
    tone: "green",
    kind: "pileup",
    tag: "PILE",
  },
];

/// 追台要点的呈现元数据：标签、英文名、读法键、原文动作、原文边界与色相。
///
/// 顺序同 [`DX_TIPS`]；`action` 与 `boundary` 都只摘原文，`conditional` 为真表示
/// 边界取原文条件句（04）而不是禁止句。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct DxTipMeta {
  pub tag: &'static str,
  pub en: &'static str,
  pub key: &'static str,
  pub action: &'static str,
  pub boundary_label: &'static str,
  pub boundary: &'static str,
  pub conditional: bool,
  pub tone: &'static str,
}

/// 4 条追台要点的动作与边界元数据。
pub const DX_TIP_META: [DxTipMeta; 4] = [
  DxTipMeta {
    tag: "守听",
    en: "LISTEN",
    key: "守听 · split 方向",
    action: "先守听，弄清 DX 台的收听频率（split 方向）再呼叫",
    boundary_label: "禁止",
    boundary: "不要在其发射频率上呼叫",
    conditional: false,
    tone: "blue",
  },
  DxTipMeta {
    tag: "呼叫",
    en: "CALL",
    key: "只报呼号 · 1–2 次",
    action: "只报自己呼号，简洁重复 1–2 次",
    boundary_label: "禁止",
    boundary: "避免冗长",
    conditional: false,
    tone: "gold",
  },
  DxTipMeta {
    tag: "发射",
    en: "TRANSMIT",
    key: "被点才发射",
    action: "被点到才发射",
    boundary_label: "禁止",
    boundary: "未点到勿反复呼叫",
    conditional: false,
    tone: "accent",
  },
  DxTipMeta {
    tag: "排队",
    en: "WAIT",
    key: "按分区 / 前缀等待",
    action: "耐心等待轮到你的分区",
    boundary_label: "条件",
    boundary: "稀有台按分区/前缀点名时",
    conditional: true,
    tone: "green",
  },
];

/// 呼叫堆里的一条示意条：宽度百分比与是否被点到。
///
/// 条数与宽度只是版式示意，不代表实时呼叫、概率或真实呼号。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct DxCaller {
  pub width: u8,
  pub hit: bool,
}

/// 6 条呼叫条，第 4 条为被点到。
pub const DX_CALLERS: [DxCaller; 6] = [
  DxCaller {
    width: 58,
    hit: false,
  },
  DxCaller {
    width: 74,
    hit: false,
  },
  DxCaller {
    width: 46,
    hit: false,
  },
  DxCaller {
    width: 88,
    hit: true,
  },
  DxCaller {
    width: 64,
    hit: false,
  },
  DxCaller {
    width: 52,
    hit: false,
  },
];

/// 「上方 1–10 kHz」的幅度与单位，从 `DX_CONCEPTS[1]` 原文解析。
pub fn dx_up_parts() -> Option<(&'static str, &'static str)> {
  let desc = DX_CONCEPTS.get(1)?.1;
  let (_, tail) = desc.split_once("上方 ")?;
  let (range, rest) = tail.split_once(' ')?;
  let unit = rest.split_whitespace().next()?;
  (!range.is_empty() && !unit.is_empty()).then_some((range, unit))
}

/// DX 窗口示例的波段与频率范围，从 `DX_CONCEPTS[2]` 原文「（如 20m 14.190–14.200）」解析。
pub fn dx_window_example() -> Option<(&'static str, &'static str)> {
  let desc = DX_CONCEPTS.get(2)?.1;
  let (_, tail) = desc.split_once("如 ")?;
  let tail = tail.trim_end_matches('。').trim_end_matches('）');
  let (band, range) = tail.split_once(' ')?;
  (!band.is_empty() && !range.is_empty()).then_some((band, range))
}

/// DX 窗口的起止端点，从 [`dx_window_example`] 的频率范围拆出。
pub fn dx_window_edges() -> Option<(&'static str, &'static str)> {
  let (_, range) = dx_window_example()?;
  range.split_once('–')
}

/// 核心概念数（取自 [`DX_CONCEPTS`] 长度）。
pub fn dx_concept_count() -> usize {
  DX_CONCEPTS.len()
}

/// 追台要点数（取自 [`DX_TIPS`] 长度）。
pub fn dx_tip_count() -> usize {
  DX_TIPS.len()
}

/// 原文段数：每条概念含术语与说明两段，每条要点一段。
pub fn dx_segment_count() -> usize {
  DX_CONCEPTS.len() * 2 + DX_TIPS.len()
}

/// 呼叫堆条数（取自 [`DX_CALLERS`] 长度）。
pub fn dx_caller_count() -> usize {
  DX_CALLERS.len()
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn dx_data_populated() {
    assert!(!DX_CONCEPTS.is_empty());
    assert!(!DX_TIPS.is_empty());
  }

  #[test]
  fn concept_meta_matches_concepts() {
    assert_eq!(DX_CONCEPT_META.len(), DX_CONCEPTS.len());
    for (index, meta) in DX_CONCEPT_META.iter().enumerate() {
      assert_eq!(meta.no, format!("{:02}", index + 1));
      assert!(!meta.en.trim().is_empty());
      assert!(!meta.key.trim().is_empty());
      assert!(!meta.tag.trim().is_empty());
      assert!(!meta.tone.trim().is_empty());
      assert!(!meta.kind.trim().is_empty());
    }
    assert!(DX_CONCEPTS[0].1.contains("A 频率收听"));
    assert!(DX_CONCEPTS[0].1.contains("B 频率发射"));
    assert!(DX_CONCEPTS[1].1.contains("1–10 kHz"));
    assert!(DX_CONCEPTS[2].1.contains("20m 14.190–14.200"));
    assert!(DX_CONCEPTS[3].1.contains("同时呼叫"));
    assert!(DX_CONCEPTS[3].1.contains("耐心守听"));
  }

  #[test]
  fn tip_meta_is_excerpt_of_source() {
    assert_eq!(DX_TIP_META.len(), DX_TIPS.len());
    for (index, meta) in DX_TIP_META.iter().enumerate() {
      assert!(!meta.tag.trim().is_empty());
      assert!(!meta.en.trim().is_empty());
      assert!(!meta.key.trim().is_empty());
      assert!(!meta.action.trim().is_empty());
      assert!(!meta.boundary.trim().is_empty());
      let text = DX_TIPS[index];
      assert!(
        text.contains(meta.action),
        "要点 {} 的动作「{}」应能在原文找到",
        index + 1,
        meta.action
      );
      assert!(
        text.contains(meta.boundary),
        "要点 {} 的边界「{}」应能在原文找到",
        index + 1,
        meta.boundary
      );
      assert_eq!(meta.conditional, meta.boundary_label == "条件");
    }
    assert!(DX_TIP_META[3].conditional);
    assert!(DX_TIP_META[..3].iter().all(|meta| !meta.conditional));
  }

  #[test]
  fn up_and_window_parse_from_concepts() {
    assert_eq!(dx_up_parts(), Some(("1–10", "kHz")));
    assert_eq!(dx_window_example(), Some(("20m", "14.190–14.200")));
    assert_eq!(dx_window_edges(), Some(("14.190", "14.200")));
  }

  #[test]
  fn callers_form_single_highlight_sample() {
    assert_eq!(dx_caller_count(), 6);
    assert!(
      DX_CALLERS
        .iter()
        .all(|caller| (1..=100).contains(&caller.width)),
      "示意宽度应在百分比范围内"
    );
    let hits: Vec<usize> = DX_CALLERS
      .iter()
      .enumerate()
      .filter(|(_, caller)| caller.hit)
      .map(|(index, _)| index)
      .collect();
    assert_eq!(hits, vec![3]);
  }

  #[test]
  fn counts_follow_source_rows() {
    assert_eq!(dx_concept_count(), 4);
    assert_eq!(dx_tip_count(), 4);
    assert_eq!(dx_segment_count(), 12);
  }
}
