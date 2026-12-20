//! RTTY / PSK31（现代风）：按设计板 `pg_rtty` 落成 S9「电传台」（TELETYPE BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 / 副标题 / 范围说明 +
//! 300px 双通道监看）→ 模式带（0–70 波特共用速度尺 + 5 条模式 + 弱信号分隔）→
//! 波段梯 5 个频率 | 操作纸条 4 条。
//!
//! 数据口径：5 条模式、5 个频率、4 条要点全部来自 `ham_web_core::rtty`（编译期常量）；
//! 中文原文经 `kt_tracked` 走知识库词典。族标签、读数摘要、速度尺、弱信号轨道、波段徽标、
//! 中国标注、操作域与关键词 chip 只是呈现派生，原文整句仍完整显示；所有计数由数组长度派生。
//! 页面无输入 / 判分 / 筛选 / 存储 / 请求；页尾「自测 3 题」与「相关主题」仍由路由外壳追加；
//! 设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板不进产品页。

mod band_row;
mod bands_panel;
mod head;
mod mode_row;
mod mode_strip;
mod monitor;
mod monitor_trace;
mod page;
mod panel_foot;
mod speed_axis;
mod tape_panel;
mod tip_row;
mod weak_divider;

use ham_web_core::rtty::{
  RTTY_FREQS, RTTY_MODE_META, RTTY_MODES, RTTY_TIPS, RttyFamily, freq_mhz, rt_baud_label,
};

use crate::i18n::{decimal_comma, mode_count_text, pair, t, tf, tp};

pub(crate) use page::ModernRttyPage;

/// 一条模式的三行读数词条键（标签 / 主读数 / 次要读数）。
pub(super) struct ModeText {
  pub label_key: &'static str,
  pub value_key: &'static str,
  pub sub_key: &'static str,
}

/// 与 `RTTY_MODES` 同序：RTTY → PSK31 → PSK63 → JT65 → JS8Call。
pub(super) const MODE_TEXT: [ModeText; RTTY_MODES.len()] = [
  ModeText {
    label_key: "knowledge.rt-readout-rate",
    value_key: "knowledge.rt-rate-value",
    sub_key: "knowledge.rt-rate-rtty-sub",
  },
  ModeText {
    label_key: "knowledge.rt-readout-rate",
    value_key: "knowledge.rt-rate-value",
    sub_key: "knowledge.rt-rate-psk31-sub",
  },
  ModeText {
    label_key: "knowledge.rt-readout-rate",
    value_key: "knowledge.rt-rate-value",
    sub_key: "knowledge.rt-rate-psk63-sub",
  },
  ModeText {
    label_key: "knowledge.rt-readout-cycle",
    value_key: "knowledge.rt-cycle-value",
    sub_key: "knowledge.rt-cycle-sub",
  },
  ModeText {
    label_key: "knowledge.rt-readout-frame",
    value_key: "knowledge.rt-frame-value",
    sub_key: "knowledge.rt-frame-sub",
  },
];

/// 键盘模式主读数：数字取 `RTTY_MODE_META.baud`，单位走 `knowledge.rt-rate-value` 模板，
/// 刻度与读数共用 `rt_baud_label`；弱信号模式的主读数是定性词条，直接翻译。
pub(super) fn readout_value(baud: Option<f64>, value_key: &'static str) -> String {
  match baud {
    Some(baud) => tf(value_key, &[&rt_baud_label(baud, decimal_comma())]),
    None => t(value_key),
  }
}

/// 模式族标签词条键：RTTY 复用已登记的信号名，PSK / 弱信号在知识域登记。
pub(super) fn family_key(family: RttyFamily) -> &'static str {
  match family {
    RttyFamily::Rtty => "signal.rtty-name",
    RttyFamily::Psk => "knowledge.rt-family-psk",
    RttyFamily::Weak => "knowledge.rt-family-weak",
  }
}

/// 一条操作要点的呈现派生：操作域色相标识与标签 / 关键词词条键。
///
/// 标签与关键词都从条文原文摘出，只用于扫读，不是额外参数。
pub(super) struct TipMeta {
  pub domain: &'static str,
  pub label_key: &'static str,
  pub key_key: &'static str,
}

/// 与 `RTTY_TIPS` 同序：竞赛 → 电平 → 选通 → 功率。
pub(super) const TIP_META: [TipMeta; RTTY_TIPS.len()] = [
  TipMeta {
    domain: "contest",
    label_key: "contest.contest",
    key_key: "knowledge.rt-tip-key-cq",
  },
  TipMeta {
    domain: "level",
    label_key: "morse.level",
    key_key: "knowledge.rt-tip-key-audio",
  },
  TipMeta {
    domain: "select",
    label_key: "knowledge.rt-tip-domain-select",
    key_key: "knowledge.rt-tip-key-fsk",
  },
  TipMeta {
    domain: "power",
    label_key: "contest.power",
    key_key: "knowledge.rt-tip-key-power",
  },
];

/// 频率条数的复数文案。
pub(super) fn freq_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.rt-freq-count", count, &[&n])
}

/// 操作要点条数的复数文案。
pub(super) fn tip_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.cw-tip-count", count, &[&n])
}

/// 模式带面板头口径：`5 模式 · 键盘流 3 + 弱信号 2`（键盘 / 弱信号条数从元数据派生）。
pub(super) fn modes_meta_text() -> String {
  let keyboard = RTTY_MODE_META
    .iter()
    .filter(|meta| meta.baud.is_some())
    .count();
  let weak = RTTY_MODE_META.len() - keyboard;
  pair(
    &mode_count_text(RTTY_MODES.len()),
    &tf(
      "knowledge.rt-modes-meta-tail",
      &[&keyboard.to_string(), &weak.to_string()],
    ),
  )
}

/// 波段梯面板头口径：`5 个波段 · 3.580 → 28.080 MHz`（首尾频点取自 `RTTY_FREQS`）。
pub(super) fn bands_meta_text() -> String {
  let count = RTTY_FREQS.len();
  let n = count.to_string();
  let first = RTTY_FREQS.first().map_or("", |(freq, _)| freq_mhz(freq));
  let last = RTTY_FREQS.last().map_or("", |(freq, _)| freq_mhz(freq));
  pair(
    &tp("knowledge.rt-band-count", count, &[&n]),
    &tf("knowledge.rt-band-range", &[first, last]),
  )
}

/// 操作纸条面板头口径：`4 条 · 4 个操作域`。
pub(super) fn tips_meta_text() -> String {
  let count = RTTY_TIPS.len();
  let domains = TIP_META.len();
  let n = count.to_string();
  let d = domains.to_string();
  pair(
    &tp("exam.formula-item-count", count, &[&n]),
    &tp("knowledge.rt-domain-count", domains, &[&d]),
  )
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn counts_and_meta_derive_from_the_core_tables() {
    assert_eq!(mode_count_text(RTTY_MODES.len()), "5 模式");
    assert_eq!(freq_count_text(RTTY_FREQS.len()), "5 频率");
    assert_eq!(tip_count_text(RTTY_TIPS.len()), "4 条要点");
    assert_eq!(modes_meta_text(), "5 模式 · 键盘流 3 + 弱信号 2");
    assert_eq!(bands_meta_text(), "5 个波段 · 3.580 → 28.080 MHz");
    assert_eq!(tips_meta_text(), "4 条 · 4 个操作域");
  }

  #[test]
  fn meta_tables_stay_aligned_with_the_core_tables() {
    assert_eq!(MODE_TEXT.len(), RTTY_MODES.len());
    assert_eq!(TIP_META.len(), RTTY_TIPS.len());
    assert_eq!(
      TIP_META.each_ref().map(|meta| meta.domain),
      ["contest", "level", "select", "power"]
    );
    let keys = MODE_TEXT
      .iter()
      .flat_map(|text| [text.label_key, text.value_key, text.sub_key])
      .chain(
        TIP_META
          .iter()
          .flat_map(|meta| [meta.label_key, meta.key_key]),
      )
      .chain([
        "knowledge.rt-title",
        "knowledge.rt-kicker",
        "knowledge.rt-title-en",
        "knowledge.rt-scope",
        "knowledge.rt-freq-count",
        "knowledge.rt-monitor-title",
        "knowledge.rt-monitor-scope",
        "knowledge.rt-monitor-note",
        "knowledge.rt-modes-panel",
        "knowledge.rt-modes-meta-tail",
        "knowledge.rt-axis-title",
        "knowledge.rt-axis-note",
        "knowledge.rt-weak-label",
        "knowledge.rt-weak-divider",
        "knowledge.rt-modes-foot",
        "knowledge.rt-family-psk",
        "knowledge.rt-family-weak",
        "knowledge.rt-frame-label",
        "knowledge.rt-bands-panel",
        "knowledge.rt-band-count",
        "knowledge.rt-band-range",
        "knowledge.rt-bands-foot",
        "knowledge.rt-tips-panel",
        "knowledge.rt-domain-count",
        "knowledge.rt-tips-foot",
        "knowledge.rt-tip-domain-select",
      ]);
    for key in keys {
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
    }
    assert_eq!(t(family_key(RttyFamily::Rtty)), "RTTY");
    assert_eq!(t(family_key(RttyFamily::Psk)), "PSK");
    assert_eq!(t(family_key(RttyFamily::Weak)), "弱信号");
  }

  #[test]
  fn readout_values_derive_from_the_core_baud() {
    let keyboard: Vec<String> = RTTY_MODE_META
      .iter()
      .zip(MODE_TEXT.iter())
      .filter_map(|(meta, text)| {
        let baud = meta.baud?;
        assert_eq!(text.value_key, "knowledge.rt-rate-value");
        Some(readout_value(Some(baud), text.value_key))
      })
      .collect();
    assert_eq!(keyboard, ["45.45 波特", "31.25 波特", "62.5 波特"]);
    let weak: Vec<String> = RTTY_MODE_META
      .iter()
      .zip(MODE_TEXT.iter())
      .filter(|(meta, _)| meta.baud.is_none())
      .map(|(_, text)| readout_value(None, text.value_key))
      .collect();
    assert_eq!(weak, ["1 分钟周期", "FT8 结构"]);
    assert_eq!(
      readout_value(Some(45.45), "knowledge.rt-rate-value"),
      "45.45 波特"
    );
  }

  #[test]
  fn footnotes_keep_only_reader_facing_caveats() {
    let modes = t("knowledge.rt-modes-foot");
    assert!(modes.contains("不是波特读数"));
    assert!(!modes.contains("原文") && !modes.contains("照录") && !modes.contains("core"));
    let bands = t("knowledge.rt-bands-foot");
    assert!(bands.contains("不是频谱实测"));
    assert!(!bands.contains("原文") && !bands.contains("照录") && !bands.contains("core"));
    let tips = t("knowledge.rt-tips-foot");
    assert!(tips.contains("扫读"));
    assert!(!tips.contains("原文") && !tips.contains("照录") && !tips.contains("core"));
    let scope = t("knowledge.rt-scope");
    assert!(!scope.contains("页尾") && !scope.contains("路由外壳"));
    let monitor = t("knowledge.rt-monitor-note");
    assert!(monitor.contains("不表示实测频谱"));
    assert!(!monitor.contains("取自"));
  }
}
