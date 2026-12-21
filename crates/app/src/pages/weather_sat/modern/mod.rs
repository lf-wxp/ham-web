//! 气象卫星接收（现代风）：按设计板 `pg_weather_sat` 落成 S9「过境台」（PASS DECK）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 / 副标题 / 范围说明 +
//! 两频段索引，右侧过境窗）→ APT 解码台（唯一实心动作）→ 过境序列（5 步）→
//! 卫星架（137 MHz / 1.7 GHz 两段 + 频点尺）→ 术语 2×2 | 接收条件 4 行。
//!
//! 数据口径：6 颗卫星、5 步上手、4 个概念与 4 条要点全部来自 `ham_web_core::weather_sat`
//! （编译期常量）；中文原文经 `kt_tracked` 走知识库词典。频段分组、频点尺、相位标签、
//! 术语标签与图示、接收条件的域与关键词、过境窗图形只是呈现派生，原文整句仍完整显示；
//! 所有计数由数组长度派生。页面无输入 / 判分 / 筛选 / 存储 / 请求；页尾「自测 3 题」与
//! 「相关主题」仍由路由外壳追加；设计板专用的版式状态 / 数据契约 / 族级参考 /
//! 页尾位置面板与页头签名徽标不进产品页。

mod band_index;
mod band_section;
mod condition_row;
mod conditions_panel;
mod dock;
mod freq_track;
mod head;
mod monitor;
mod page;
mod panel_foot;
mod rack_panel;
mod sat_row;
mod scope_line;
mod sequence_panel;
mod step_card;
mod term_card;
mod term_glyph;
mod terms_panel;

use ham_web_core::text::format_ordinal;
use ham_web_core::weather_sat::{
  APT_GUIDE, WEATHER_CONCEPTS, WEATHER_SATS, WEATHER_TIPS, WeatherSatBand, weather_pass_window,
  weather_sat_band,
};

use crate::i18n::{pair, t, tf, tp};

pub(crate) use page::ModernWeatherSatPage;

/// 4 个术语的呈现派生：图示标识、色相与标签词条键（模拟 / 数字 / 短波 / 天线）。
/// 下标与 `WEATHER_CONCEPTS` 一一对应。
pub(super) struct ConceptMeta {
  pub glyph: &'static str,
  pub tone: &'static str,
  pub tag_key: &'static str,
}

pub(super) const CONCEPT_META: [ConceptMeta; WEATHER_CONCEPTS.len()] = [
  ConceptMeta {
    glyph: "apt",
    tone: "accent",
    tag_key: "knowledge.ws-concept-tag-analog",
  },
  ConceptMeta {
    glyph: "lrpt",
    tone: "blue",
    tag_key: "knowledge.ws-concept-tag-digital",
  },
  ConceptMeta {
    glyph: "wefax",
    tone: "gold",
    tag_key: "knowledge.ws-concept-tag-hf",
  },
  ConceptMeta {
    glyph: "qfh",
    tone: "green",
    tag_key: "knowledge.ws-concept-tag-antenna",
  },
];

/// 两个频段的呈现文案：标题与一行说明；频段徽标、轴与刻度取自 `WeatherSatBand`。
pub(super) struct BandMeta {
  pub band: WeatherSatBand,
  pub title_key: &'static str,
  pub hint_key: &'static str,
}

pub(super) const BAND_META: [BandMeta; 2] = [
  BandMeta {
    band: WeatherSatBand::Vhf,
    title_key: "knowledge.ws-band-vhf-title",
    hint_key: "knowledge.ws-band-vhf-hint",
  },
  BandMeta {
    band: WeatherSatBand::Lband,
    title_key: "knowledge.ws-band-lband-title",
    hint_key: "knowledge.ws-band-lband-hint",
  },
];

/// 一条上手步骤的相位（呈现分组）：①–③ 准备、④ 守听、⑤ 录制；不新增步骤。
pub(super) struct StepPhaseMeta {
  /// 与页面 `data-phase` 一致的小写标识。
  pub key: &'static str,
  pub label_key: &'static str,
}

/// 与 `APT_GUIDE` 同序：准备设备 → 制作天线 → 安装软件 → 等待过境 → 录制并解码。
pub(super) const STEP_PHASE: [StepPhaseMeta; APT_GUIDE.len()] = [
  StepPhaseMeta {
    key: "prep",
    label_key: "knowledge.ws-phase-prep",
  },
  StepPhaseMeta {
    key: "prep",
    label_key: "knowledge.ws-phase-prep",
  },
  StepPhaseMeta {
    key: "prep",
    label_key: "knowledge.ws-phase-prep",
  },
  StepPhaseMeta {
    key: "listen",
    label_key: "knowledge.ws-phase-listen",
  },
  StepPhaseMeta {
    key: "capture",
    label_key: "knowledge.ws-phase-capture",
  },
];

/// 一条接收要点的呈现派生：操作域色相标识、标签与随语言变化的关键词。
/// 标签与关键词都从条文原文摘出，只用于扫读，不是额外参数。
pub(super) struct TipMeta {
  pub domain: &'static str,
  pub label_key: &'static str,
  pub keyword: fn() -> String,
}

/// 与 `WEATHER_TIPS` 同序：设备 → 软件 → 时机 → 场地。
/// 「设备」「软件」复用词典里等义的单字词条，避免中文释义重复。
pub(super) const TIP_META: [TipMeta; WEATHER_TIPS.len()] = [
  TipMeta {
    domain: "rig",
    label_key: "log.rig",
    keyword: || t("knowledge.ws-tip-key-rig"),
  },
  TipMeta {
    domain: "software",
    label_key: "radio.software",
    keyword: || t("knowledge.ws-tip-key-software"),
  },
  TipMeta {
    domain: "timing",
    label_key: "knowledge.ws-tip-timing",
    keyword: || tf("knowledge.ws-tip-key-timing", &[weather_pass_window()]),
  },
  TipMeta {
    domain: "site",
    label_key: "knowledge.ws-tip-site",
    keyword: || t("knowledge.ws-tip-key-site"),
  },
];

/// 卫星条数的复数文案。
pub(super) fn sat_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.ws-sat-count", count, &[&n])
}

/// 上手步骤数的复数文案。
pub(super) fn step_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.ws-step-count", count, &[&n])
}

/// 概念条数的复数文案。
pub(super) fn concept_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.mdm-concept-count", count, &[&n])
}

/// 要点条数的复数文案。
pub(super) fn tip_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.cw-tip-count", count, &[&n])
}

/// 条目数的复数文案（面板头口径用）。
pub(super) fn item_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.formula-item-count", count, &[&n])
}

/// 卫星颗数的紧凑复数文案（频段段头与卫星架面板头用）。
pub(super) fn sat_unit_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.ws-sat-unit", count, &[&n])
}

/// 频段数的复数文案。
pub(super) fn band_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.ws-band-count", count, &[&n])
}

/// 范围说明里的接收流程步数文案。
pub(super) fn scope_steps_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.ws-scope-steps", count, &[&n])
}

/// 范围说明里的接收要点数文案。
pub(super) fn scope_tips_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.ws-scope-tips", count, &[&n])
}

/// 页头读数：`6 颗卫星 · 5 步上手 · 4 概念 · 4 条要点`（与设计板同序）。
pub(super) fn summary_text() -> String {
  pair(
    &pair(
      &sat_count_text(WEATHER_SATS.len()),
      &step_count_text(APT_GUIDE.len()),
    ),
    &pair(
      &concept_count_text(WEATHER_CONCEPTS.len()),
      &tip_count_text(WEATHER_TIPS.len()),
    ),
  )
}

/// 过境序列面板头口径：`5 步上手 · 10–15 分钟窗口`（窗口取自接收要点第 3 条）。
pub(super) fn sequence_meta_text() -> String {
  pair(
    &step_count_text(APT_GUIDE.len()),
    &tf("knowledge.ws-window", &[weather_pass_window()]),
  )
}

/// 卫星架面板头口径：`6 颗 · 2 个频段`。
pub(super) fn rack_meta_text() -> String {
  pair(
    &sat_unit_text(WEATHER_SATS.len()),
    &band_count_text(BAND_META.len()),
  )
}

/// 术语面板头口径：`4 概念`。
pub(super) fn terms_meta_text() -> String {
  concept_count_text(WEATHER_CONCEPTS.len())
}

/// 接收条件面板头口径：`4 条 · 设备 / 软件 / 时机 / 场地`。
pub(super) fn conditions_meta_text() -> String {
  let domains: Vec<String> = TIP_META.iter().map(|meta| t(meta.label_key)).collect();
  pair(&item_count_text(WEATHER_TIPS.len()), &domains.join(" / "))
}

/// 某个频段里的卫星下标（只按 `freq` 数值归组，保持 `WEATHER_SATS` 原顺序）。
pub(super) fn band_indexes(band: WeatherSatBand) -> Vec<usize> {
  WEATHER_SATS
    .iter()
    .enumerate()
    .filter(|(_, sat)| weather_sat_band(sat.freq) == band)
    .map(|(index, _)| index)
    .collect()
}

/// 两位序号（`01`–`04`）。
pub(super) fn ordinal(index: usize) -> String {
  format_ordinal(index)
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn counts_and_meta_derive_from_the_core_tables() {
    assert_eq!(sat_count_text(WEATHER_SATS.len()), "6 颗卫星");
    assert_eq!(step_count_text(APT_GUIDE.len()), "5 步上手");
    assert_eq!(concept_count_text(WEATHER_CONCEPTS.len()), "4 概念");
    assert_eq!(tip_count_text(WEATHER_TIPS.len()), "4 条要点");
    assert_eq!(summary_text(), "6 颗卫星 · 5 步上手 · 4 概念 · 4 条要点");
    assert_eq!(sequence_meta_text(), "5 步上手 · 10–15 分钟窗口");
    assert_eq!(rack_meta_text(), "6 颗 · 2 个频段");
    assert_eq!(terms_meta_text(), "4 概念");
    assert_eq!(conditions_meta_text(), "4 条 · 设备 / 软件 / 时机 / 场地");
    assert_eq!(sat_unit_text(4), "4 颗");
    assert_eq!(band_count_text(2), "2 个频段");
    assert!(t("knowledge.ws-scope").contains("{}"));
    assert!(t("knowledge.ws-window").contains("{}"));
  }

  #[test]
  fn timing_keyword_uses_the_pass_window() {
    assert_eq!(
      (TIP_META[2].keyword)(),
      format!("{} min", weather_pass_window())
    );
    assert!(t("knowledge.ws-tip-key-timing").contains("{}"));
  }

  #[test]
  fn meta_tables_stay_aligned_with_the_core_tables() {
    assert_eq!(CONCEPT_META.len(), WEATHER_CONCEPTS.len());
    assert_eq!(TIP_META.len(), WEATHER_TIPS.len());
    assert_eq!(STEP_PHASE.len(), APT_GUIDE.len());
    assert_eq!(
      CONCEPT_META.each_ref().map(|meta| meta.glyph),
      ["apt", "lrpt", "wefax", "qfh"]
    );
    assert_eq!(
      CONCEPT_META.each_ref().map(|meta| meta.tone),
      ["accent", "blue", "gold", "green"]
    );
    assert_eq!(
      TIP_META.each_ref().map(|meta| meta.domain),
      ["rig", "software", "timing", "site"]
    );
    assert_eq!(
      STEP_PHASE.each_ref().map(|meta| meta.key),
      ["prep", "prep", "prep", "listen", "capture"]
    );
    for (index, (title, ..)) in APT_GUIDE.iter().enumerate() {
      let prefix = ["①", "②", "③", "④", "⑤"][index];
      assert!(title.starts_with(prefix), "{title} 应以 {prefix} 开头");
    }
    assert_eq!(band_indexes(WeatherSatBand::Vhf), [0, 1, 2, 3]);
    assert_eq!(band_indexes(WeatherSatBand::Lband), [4, 5]);
    let keys = CONCEPT_META
      .iter()
      .map(|meta| meta.tag_key)
      .chain(
        BAND_META
          .iter()
          .flat_map(|meta| [meta.title_key, meta.hint_key]),
      )
      .chain(STEP_PHASE.iter().map(|meta| meta.label_key))
      .chain(TIP_META.iter().map(|meta| meta.label_key))
      .chain([
        "knowledge.ws-kicker",
        "knowledge.ws-title-en",
        "knowledge.ws-scope",
        "knowledge.ws-scope-sdr",
        "knowledge.ws-scope-sat",
        "knowledge.ws-monitor-label",
        "knowledge.ws-monitor-tag",
        "knowledge.ws-monitor-note",
        "knowledge.ws-pass-label",
        "knowledge.ws-dock-flag",
        "knowledge.ws-sequence-panel",
        "knowledge.ws-step-go",
        "knowledge.ws-rack-panel",
        "knowledge.ws-sat-legacy",
        "knowledge.ws-rack-foot",
        "knowledge.ws-terms-panel",
        "knowledge.ws-terms-foot",
        "knowledge.ws-conditions-panel",
        "knowledge.ws-conditions-foot",
        "knowledge.ws-sat-count",
        "knowledge.ws-step-count",
        "knowledge.ws-sat-unit",
        "knowledge.ws-band-count",
        "knowledge.ws-scope-steps",
        "knowledge.ws-scope-tips",
        "knowledge.ws-window",
        "knowledge.ws-tip-key-rig",
        "knowledge.ws-tip-key-software",
        "knowledge.ws-tip-key-timing",
        "knowledge.ws-tip-key-site",
        "knowledge.ws-tip-timing",
        "knowledge.ws-tip-site",
        "radio.apt-image-decoding",
        "radio.got-an-apt-recording",
        "radio.upload-a-wav-to",
        "radio.open-the-apt-decoder",
        "radio.noaa-apt-meteor-lrpt",
        "shell.weather-satellites",
      ]);
    for key in keys {
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
    }
  }

  #[test]
  fn footnotes_keep_only_reader_facing_caveats() {
    let rack = t("knowledge.ws-rack-foot");
    assert!(rack.contains("不代表"));
    assert!(!rack.contains("原文") && !rack.contains("照录") && !rack.contains("core"));
    let terms = t("knowledge.ws-terms-foot");
    assert!(terms.contains("只表达"));
    assert!(!terms.contains("原文") && !terms.contains("照录") && !terms.contains("core"));
    let conditions = t("knowledge.ws-conditions-foot");
    assert!(conditions.contains("扫读"));
    assert!(!conditions.contains("勾选") && !conditions.contains("保存"));
    assert!(
      !conditions.contains("原文") && !conditions.contains("照录") && !conditions.contains("core")
    );
    let scope = t("knowledge.ws-scope");
    assert!(!scope.contains("页尾") && !scope.contains("路由外壳") && !scope.contains("core"));
    let monitor = t("knowledge.ws-monitor-note");
    assert!(monitor.contains("示意"));
    assert!(!monitor.contains("取自") && !monitor.contains("要点第"));
  }
}
