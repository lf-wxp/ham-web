//! 数字信号处理基础（现代风）：按设计板 `pg_dsp` 落成 S9「采样台」（SAMPLING BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 / 副标题 / 范围说明 +
//! 308px 采样监看 连续 / 采样 / 量化 与 `fs > 2 · fmax` 闸）→ 四个站（离散化 4 /
//! 频域 2 / 运算 2 / 系统 2，10 条概念）→ 采样与量化（5 条公式读数台 + 位数阶梯）→
//! 窗函数（5 窗：窗形 / 主瓣格 / 旁瓣尺 / 原文 + 取舍轴）→ 滤波器（2 通用 + 2 专用）→
//! 典型 SDR 接收链（6 站 + 交叉引用）→ 要点（5 行序号 + 派生标签 + 原文）。
//!
//! 数据口径：10 条概念、5 条公式、5 个窗、4 类滤波器、6 步链路与 5 条要点全部来自
//! `ham_web_core::dsp_basics`（编译期常量）；中文原文经 `kt_tracked` 走知识库词典。
//! 四个站、角色标签、公式小图、位数阶梯、窗形与旁瓣刻度、滤波器四格读数、链路域标签
//! 与交叉引用只是呈现派生，原文整句仍完整显示；所有计数由数组长度派生。页面无输入 /
//! 判分 / 筛选 / 存储 / 请求；页尾「自测 3 题」与「相关主题」仍由路由外壳追加；设计板
//! 专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板不进产品页。

mod bits_ladder;
mod chain_panel;
mod chain_stage;
mod concept_card;
mod filter_card;
mod filter_glyph;
mod filter_group;
mod filters_panel;
mod formula_row;
mod formula_viz;
mod formulas_panel;
mod head;
mod monitor;
mod page;
mod stage_trace;
mod station;
mod stations_panel;
mod tips_panel;
mod trace_glyph;
mod window_row;
mod window_shape;
mod windows_panel;

use ham_web_core::dsp_basics::{
  BITS_LADDER, DSP_CONCEPTS, DSP_FORMULAS, DSP_STEPS, DSP_TIPS, DspStation, FILTER_TYPES,
  FilterGroup, StepRef, StepRefKind, WINDOW_TABLE,
};
use ham_web_core::text::format_ordinal;

use crate::i18n::{tf, tp};
use crate::kit_modern::knowledge_parts;

pub(crate) use page::ModernDspPage;

/// 一个站的展示派生信息（站名键、英文小标、速记键与色轨）。
pub(super) struct StationMeta {
  pub name_key: &'static str,
  pub en: &'static str,
  pub note_key: &'static str,
  pub tone: &'static str,
}

/// 与 `DspStation::ALL` 同序：离散化 → 频域 → 运算 → 系统。
pub(super) const STATION_META: [StationMeta; DspStation::ALL.len()] = [
  StationMeta {
    name_key: "knowledge.dsp-station-discretize",
    en: "DISCRETIZE",
    note_key: "knowledge.dsp-station-discretize-note",
    tone: "blue",
  },
  StationMeta {
    name_key: "knowledge.dsp-station-spectrum",
    en: "SPECTRUM",
    note_key: "knowledge.dsp-station-spectrum-note",
    tone: "accent",
  },
  StationMeta {
    name_key: "knowledge.dsp-operations",
    en: "OPERATIONS",
    note_key: "knowledge.dsp-station-operations-note",
    tone: "violet",
  },
  StationMeta {
    name_key: "knowledge.dsp-station-system",
    en: "SYSTEM",
    note_key: "knowledge.dsp-station-system-note",
    tone: "green",
  },
];

/// 10 条概念的角色标签（下标与 `DSP_CONCEPTS` 一一对应）。
pub(super) const CONCEPT_ROLE_KEYS: [&str; DSP_CONCEPTS.len()] = [
  "knowledge.mdt-role-action",
  "knowledge.dsp-role-condition",
  "knowledge.dsp-role-risk",
  "knowledge.mdt-role-action",
  "knowledge.dsp-role-transform",
  "knowledge.dsp-role-process",
  "knowledge.dsp-operations",
  "knowledge.dsp-role-resample",
  "knowledge.dsp-role-architecture",
  "knowledge.dsp-role-loop",
];

/// 页头采样监看的三条迹线。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum MonitorTrace {
  Continuous,
  Sampled,
  Quantized,
}

impl MonitorTrace {
  /// 显示顺序：连续 → 采样 → 量化。
  pub(super) const ALL: [Self; 3] = [Self::Continuous, Self::Sampled, Self::Quantized];

  /// 与设计板 `data-trace` 一致的小写标识。
  pub(super) const fn as_str(self) -> &'static str {
    match self {
      Self::Continuous => "continuous",
      Self::Sampled => "sampled",
      Self::Quantized => "quantized",
    }
  }

  /// 行标签词条。
  pub(super) const fn label_key(self) -> &'static str {
    match self {
      Self::Continuous => "knowledge.dsp-scope-continuous",
      Self::Sampled => "knowledge.dsp-scope-sampled",
      Self::Quantized => "knowledge.dsp-scope-quantized",
    }
  }
}

/// 滤波器一组的展示派生信息。
pub(super) struct FilterGroupMeta {
  pub name_key: &'static str,
  pub en: &'static str,
  pub note_key: &'static str,
}

/// 与 `FilterGroup::ALL` 同序：通用 → 专用。
pub(super) const FILTER_GROUP_META: [FilterGroupMeta; FilterGroup::ALL.len()] = [
  FilterGroupMeta {
    name_key: "knowledge.dsp-group-general",
    en: "GENERAL",
    note_key: "knowledge.dsp-group-general-note",
  },
  FilterGroupMeta {
    name_key: "knowledge.dsp-group-special",
    en: "SPECIAL",
    note_key: "knowledge.dsp-group-special-note",
  },
];

/// 4 类滤波器卡的角标（与 `FILTER_TYPES` 同序）。
pub(super) const FILTER_TAG_KEYS: [&str; FILTER_TYPES.len()] = [
  "knowledge.dsp-filter-tag-linear",
  "knowledge.dsp-filter-tag-feedback",
  "knowledge.dsp-filter-tag-optimal",
  "knowledge.dsp-filter-tag-required",
];

/// 4 类滤波器的四格读数（标签键, 取值键），是原文说明的取值重排。
pub(super) const FILTER_SPECS: [[(&str, &str); 4]; FILTER_TYPES.len()] = [
  [
    ("knowledge.dsp-spec-phase", "knowledge.dsp-spec-linear"),
    ("knowledge.dsp-spec-stability", "knowledge.dsp-spec-stable"),
    ("tools.order", "home.waterfall-high"),
    ("knowledge.dsp-spec-cost", "knowledge.dsp-spec-large"),
  ],
  [
    ("knowledge.dsp-spec-phase", "knowledge.dsp-spec-nonlinear"),
    ("knowledge.dsp-spec-stability", "knowledge.dsp-spec-careful"),
    ("tools.order", "knowledge.dsp-spec-lower-order"),
    (
      "knowledge.dsp-spec-efficiency",
      "knowledge.dsp-spec-efficient",
    ),
  ],
  [
    (
      "common.provenance-based-on",
      "knowledge.dsp-spec-known-waveform",
    ),
    ("knowledge.mdt-role-action", "knowledge.dsp-spec-correlate"),
    ("knowledge.dsp-spec-optimal", "knowledge.dsp-spec-max-snr"),
    ("tools.position", "knowledge.dsp-spec-demod-front"),
  ],
  [
    ("tools.position", "knowledge.dsp-spec-location"),
    ("knowledge.dsp-spec-means", "knowledge.low-pass"),
    (
      "knowledge.dsp-spec-suppress",
      "knowledge.dsp-spec-alias-image",
    ),
    ("tools.station-link-col-stage", "knowledge.dsp-spec-stages"),
  ],
];

/// 六步链路的域标签词条（取自每一步说明；数字域重复两次）。
pub(super) const STEP_DOMAIN_KEYS: [&str; DSP_STEPS.len()] = [
  "knowledge.dsp-domain-rf-analog",
  "knowledge.dsp-domain-rf-if",
  "knowledge.dsp-domain-mod-adc",
  "knowledge.dsp-domain-digital",
  "knowledge.dsp-domain-digital",
  "knowledge.dsp-domain-audio-data",
];

/// 五条要点的派生标签（下标与 `DSP_TIPS` 对应）。
pub(super) const TIP_TAG_KEYS: [&str; DSP_TIPS.len()] = [
  "knowledge.dsp-tip-tag-alias",
  "knowledge.dsp-tip-tag-bits",
  "knowledge.dsp-tip-tag-window",
  "knowledge.dsp-tip-tag-filter",
  "knowledge.dsp-tip-tag-decimate",
];

/// 带数量的词条种类。`tp` 的 key 保持字面量，`check-i18n` 靠它核对复数变体。
#[derive(Clone, Copy)]
pub(super) enum CountKind {
  Concept,
  Formula,
  Window,
  Filter,
  Chain,
  Tip,
}

/// 按当前语言选复数词形并填入唯一的 `{}`。
pub(super) fn count_text(kind: CountKind, count: usize) -> String {
  match kind {
    CountKind::Concept => knowledge_parts::concept_count_text(count),
    CountKind::Formula => tp("knowledge.dcm-formula-count", count, &[&count.to_string()]),
    CountKind::Window => tp("knowledge.dsp-window-count", count, &[&count.to_string()]),
    CountKind::Filter => tp("knowledge.dsp-filter-count", count, &[&count.to_string()]),
    CountKind::Chain => tp("knowledge.dcm-chain-count", count, &[&count.to_string()]),
    CountKind::Tip => knowledge_parts::short_tip_count_text(count),
  }
}

/// 独立词块让窄屏只在计数之间换行。
pub(super) const SUMMARY: [(CountKind, usize); 6] = [
  (CountKind::Concept, DSP_CONCEPTS.len()),
  (CountKind::Formula, DSP_FORMULAS.len()),
  (CountKind::Window, WINDOW_TABLE.len()),
  (CountKind::Filter, FILTER_TYPES.len()),
  (CountKind::Chain, DSP_STEPS.len()),
  (CountKind::Tip, DSP_TIPS.len()),
];

/// 四个站面板头口径：`10 概念`。
pub(super) fn stations_meta_text() -> String {
  count_text(CountKind::Concept, DSP_CONCEPTS.len())
}

/// 一个站的概念条数：`4 概念`。
pub(super) fn station_count_text(count: usize) -> String {
  count_text(CountKind::Concept, count)
}

/// 公式面板头口径：`5 条公式`。
pub(super) fn formulas_meta_text() -> String {
  let count = DSP_FORMULAS.len();
  tp(
    "knowledge.mdt-bw-formula-count",
    count,
    &[&count.to_string()],
  )
}

/// 窗函数面板头口径：`5 窗 · 主瓣宽 × 最高旁瓣`。
pub(super) fn windows_meta_text() -> String {
  let count = WINDOW_TABLE.len();
  tp("knowledge.dsp-windows-meta", count, &[&count.to_string()])
}

/// 滤波器面板头口径：`4 类 · 2 通用 + 2 专用`。
pub(super) fn filters_meta_text() -> String {
  let total = FILTER_TYPES.len();
  let general = FilterGroup::General.rows().len();
  let special = FilterGroup::Special.rows().len();
  tp(
    "knowledge.dsp-filters-meta",
    total,
    &[
      &total.to_string(),
      &general.to_string(),
      &special.to_string(),
    ],
  )
}

/// 链路面板头口径：`6 站 · 天线 → 输出`。
pub(super) fn chain_meta_text() -> String {
  let count = DSP_STEPS.len();
  tp("knowledge.dsp-chain-meta", count, &[&count.to_string()])
}

/// 位数阶梯标题右侧的位数序列：`8 · 12 · 16`。
pub(super) fn bits_sequence_text() -> String {
  BITS_LADDER
    .iter()
    .map(|step| step.bits.to_string())
    .collect::<Vec<_>>()
    .join(" · ")
}

/// 位数阶梯脚注：三组位数与 dB 读数由 `BITS_LADDER` 派生。
pub(super) fn bits_note_text() -> String {
  let nums: Vec<String> = BITS_LADDER
    .iter()
    .flat_map(|step| [step.bits.to_string(), step.db.to_string()])
    .collect();
  let args: Vec<&str> = nums.iter().map(String::as_str).collect();
  tf("knowledge.dsp-bits-note", &args)
}

/// 一条链路交叉引用的可读文本（编号由零基下标派生）。
pub(super) fn step_ref_text(step_ref: StepRef) -> String {
  let first = format_ordinal(step_ref.first);
  match step_ref.kind {
    StepRefKind::ConceptRange => {
      let last = format_ordinal(step_ref.last);
      tf("knowledge.dsp-ref-concept-range", &[&first, &last])
    }
    StepRefKind::Formula => tf("knowledge.dsp-ref-formula", &[&first]),
    StepRefKind::Concept => tf("knowledge.dsp-ref-concept", &[&first]),
    StepRefKind::FilterRange => {
      let last = format_ordinal(step_ref.last);
      tf("knowledge.dsp-ref-filter-range", &[&first, &last])
    }
  }
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::i18n::t;
  use ham_web_core::dsp_basics::{DSP_TIPS, FILTER_GLYPHS, FORMULA_VIZ, STEP_REFS, WINDOW_KINDS};

  #[test]
  fn counts_and_meta_derive_from_the_core_tables() {
    assert_eq!(
      SUMMARY.map(|(kind, count)| count_text(kind, count)),
      ["10 概念", "5 公式", "5 窗", "4 滤波器", "6 链路", "5 要点"]
    );
    assert_eq!(stations_meta_text(), "10 概念");
    assert_eq!(station_count_text(4), "4 概念");
    assert_eq!(formulas_meta_text(), "5 条公式");
    assert_eq!(windows_meta_text(), "5 窗 · 主瓣宽 × 最高旁瓣");
    assert_eq!(filters_meta_text(), "4 类 · 2 通用 + 2 专用");
    assert_eq!(chain_meta_text(), "6 站 · 天线 → 输出");
    assert_eq!(bits_sequence_text(), "8 · 12 · 16");
    let note = bits_note_text();
    assert!(note.contains("8 位约 50 dB"));
    assert!(note.contains("12 位约 74 dB"));
    assert!(note.contains("16 位约 98 dB"));
    assert!(!note.contains("{}"));
  }

  #[test]
  fn meta_tables_stay_aligned_with_the_core_tables() {
    assert_eq!(STATION_META.len(), DspStation::ALL.len());
    assert_eq!(
      STATION_META.each_ref().map(|m| m.tone),
      ["blue", "accent", "violet", "green"]
    );
    assert_eq!(CONCEPT_ROLE_KEYS.len(), DSP_CONCEPTS.len());
    assert_eq!(FILTER_GROUP_META.len(), FilterGroup::ALL.len());
    assert_eq!(FILTER_TAG_KEYS.len(), FILTER_TYPES.len());
    assert_eq!(FILTER_SPECS.len(), FILTER_TYPES.len());
    assert_eq!(STEP_DOMAIN_KEYS.len(), DSP_STEPS.len());
    assert_eq!(TIP_TAG_KEYS.len(), DSP_TIPS.len());
    assert_eq!(FORMULA_VIZ.len(), DSP_FORMULAS.len());
    assert_eq!(WINDOW_KINDS.len(), WINDOW_TABLE.len());
    assert_eq!(FILTER_GLYPHS.len(), FILTER_TYPES.len());
    let keys = STATION_META
      .iter()
      .flat_map(|meta| [meta.name_key, meta.note_key])
      .chain(
        FILTER_GROUP_META
          .iter()
          .flat_map(|meta| [meta.name_key, meta.note_key]),
      )
      .chain(CONCEPT_ROLE_KEYS)
      .chain(FILTER_TAG_KEYS)
      .chain(
        FILTER_SPECS
          .iter()
          .flatten()
          .flat_map(|&(label, value)| [label, value]),
      )
      .chain(STEP_DOMAIN_KEYS);
    for key in keys {
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
    }
    let tags: Vec<String> = TIP_TAG_KEYS.iter().map(|key| t(key)).collect();
    assert_eq!(tags, ["混叠", "量化位数", "加窗", "数字滤波", "抽取"]);
  }

  #[test]
  fn monitor_traces_keep_their_display_order() {
    assert_eq!(
      MonitorTrace::ALL.each_ref().map(|trace| trace.as_str()),
      ["continuous", "sampled", "quantized"]
    );
    let labels: Vec<String> = MonitorTrace::ALL
      .iter()
      .map(|trace| t(trace.label_key()))
      .collect();
    assert_eq!(labels, ["连续", "采样", "量化"]);
  }

  #[test]
  fn step_refs_format_from_the_core_indices() {
    assert_eq!(STEP_REFS.len(), DSP_STEPS.len());
    let adc: Vec<String> = STEP_REFS[2].iter().map(|r| step_ref_text(*r)).collect();
    assert_eq!(adc, ["概念 01–04", "公式 01"]);
    let ddc: Vec<String> = STEP_REFS[3].iter().map(|r| step_ref_text(*r)).collect();
    assert_eq!(ddc, ["概念 03", "概念 08", "概念 09"]);
    let demod: Vec<String> = STEP_REFS[4].iter().map(|r| step_ref_text(*r)).collect();
    assert_eq!(demod, ["滤波器 01–03"]);
  }

  #[test]
  fn footnotes_keep_only_reader_facing_caveats() {
    let formulas = t("knowledge.dsp-formulas-foot");
    assert!(formulas.contains("不是实测曲线"));
    assert!(!formulas.contains("逐字照录"));
    assert!(!formulas.contains("core"));
    let windows = t("knowledge.dsp-windows-foot");
    assert!(windows.contains("不是窗函数的精确曲线"));
    assert!(!windows.contains("原文"));
    let filters = t("knowledge.dsp-filters-foot");
    assert!(filters.contains("不是实测响应"));
    assert!(!filters.contains("原文"));
    let chain = t("knowledge.dsp-chain-foot");
    assert!(chain.contains("不是实测波形"));
    assert!(!chain.contains("逐字照录"));
    let scope = t("knowledge.dsp-scope");
    assert!(!scope.contains("页尾"));
  }
}
