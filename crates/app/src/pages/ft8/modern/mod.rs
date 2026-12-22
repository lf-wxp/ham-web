//! FT8 / FT4（现代风）：按设计板 `pg_ft8` 落成 S9「时隙台」（SLOT BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 / 副标题 / 范围说明 +
//! 60 秒时隙盘）→ 主时基（UTC 读数 + FT8 四格 / FT4 八格两条 60 秒带 + 共用轴）→
//! QSO 序列台（说明 / 角色 / 场景 / 记录 + 回合 + 三态反馈）→ 双模式盘 →
//! 频段尺 | 开台四检（1.25 : 1）。
//!
//! 数据口径：4 条概念、11 个频点、4 条要点来自 `ham_web_core::ft8`（编译期常量）；
//! 时隙读数取 `ham_web_core::slot_clock` + 本机时钟（100 ms 刷新）；练习剧本、判分与成绩
//! 来自 `ham_web_core::ft8_practice`，台站信息读日志台站（缺失回退示例值）。
//! 中文原文经 `kt_tracked` 走知识库词典；所有计数由数组长度 / 核心常量派生。
//! 设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板不进产品页；页头签名徽标已按
//! 清理口径删除；页尾「自测 3 题」与「相关主题」仍由路由外壳追加。

mod band_row;
mod bands_panel;
mod bench_scenario;
mod check_row;
mod checks_panel;
mod clock_lane;
mod head;
mod mode_plate;
mod mode_plates;
mod page;
mod panel_foot;
mod practice_bench;
mod practice_controls;
mod practice_feedback;
mod practice_log;
mod practice_turn;
mod slot_wheel;
mod time_base;

use ham_web_core::ft8::{
  FT8_CONCEPTS, FT8_FREQS, FT8_PLATE_META, FT8_TIP_DOMAINS, FT8_TIPS, Ft8PlateKind, Ft8TipDomain,
};
use ham_web_core::ft8_practice::{KINDS, MY_TURNS, SCRIPT_STEPS};
use ham_web_core::slot_clock::{self, SlotSpec, minute_cells, period_label};

use crate::i18n::{decimal_comma, mode_count_text, t, tf, tp};

pub(crate) use page::ModernFt8Page;

/// 本机时钟的刷新间隔（毫秒）：剩余时间显示到 0.1 秒，所以取 100 ms。
pub(super) const TICK_MS: u64 = 100;

/// 主时基的两条 60 秒带：FT8（15 s）与 FT4（7.5 s）。
pub(super) const FT8_SLOT_MODES: [SlotSpec; 2] = [slot_clock::FT8, slot_clock::FT4];

/// 本页两个实时部件：时隙钟与 QSO 序列练习（页头计数「2 个工具」由它的长度派生）。
pub(super) const FT8_TOOLS: [&str; 2] = ["slot-clock", "practice"];

/// 60 秒盘的刻度数（每 5 秒一格，每 15 秒一根主刻度）。
pub(super) const WHEEL_TICKS: usize = 12;

/// 时隙盘上示意图例的指针位置（秒）：只示意节拍，不是实时读数。
pub(super) const WHEEL_HAND_SECS: u32 = 8;

/// 一条概念的三段文字键：周期标签（模式盘带周期占位）、图示标签、可选的大字读数。
pub(super) struct PlateText {
  pub cycle_key: &'static str,
  pub glyph_key: &'static str,
  pub big_key: Option<&'static str>,
  pub keys: &'static [&'static str],
}

/// 与 `FT8_CONCEPTS` 同序：FT8 → FT4 → 时间同步 → WSJT-X / JTDX。
pub(super) const PLATE_TEXT: [PlateText; FT8_CONCEPTS.len()] = [
  PlateText {
    cycle_key: "knowledge.ft8-plate-ft8-cycle",
    glyph_key: "knowledge.ft8-plate-ft8-glyph",
    big_key: None,
    keys: &[
      "knowledge.ft8-plate-key-bandwidth",
      "knowledge.ft8-plate-key-8fsk",
      "knowledge.ft8-plate-key-spacing",
      "knowledge.ft8-plate-key-bits",
      "knowledge.ft8-plate-key-power",
    ],
  },
  PlateText {
    cycle_key: "knowledge.ft8-plate-ft4-cycle",
    glyph_key: "knowledge.ft8-plate-ft4-glyph",
    big_key: None,
    keys: &[
      "knowledge.ft8-plate-key-contest",
      "knowledge.ft8-plate-key-swap",
    ],
  },
  PlateText {
    cycle_key: "knowledge.ft8-plate-time-cycle",
    glyph_key: "knowledge.ft8-plate-time-glyph",
    big_key: Some("knowledge.ft8-plate-time-big"),
    keys: &[
      "knowledge.ft8-plate-key-ntp",
      "knowledge.ft8-plate-key-within",
      "knowledge.ft8-plate-key-fail",
    ],
  },
  PlateText {
    cycle_key: "knowledge.ft8-plate-software-cycle",
    glyph_key: "knowledge.ft8-plate-software-glyph",
    big_key: Some("knowledge.ft8-plate-software-big"),
    keys: &[
      "knowledge.ft8-plate-key-sound",
      "knowledge.ft8-plate-key-cat",
    ],
  },
];

/// 一条操作要点的标签 / 关键词词条键。
///
/// 标签与关键词都从条文原文摘出，只用于扫读，不是额外参数。
pub(super) struct TipMeta {
  pub label_key: &'static str,
  pub key_key: &'static str,
}

pub(super) fn tip_meta(domain: Ft8TipDomain) -> TipMeta {
  match domain {
    Ft8TipDomain::Mode => TipMeta {
      label_key: "log.mode",
      key_key: "knowledge.ft8-usb",
    },
    Ft8TipDomain::Level => TipMeta {
      label_key: "morse.level",
      key_key: "knowledge.ft8-tip-key-alc",
    },
    Ft8TipDomain::Sequence => TipMeta {
      label_key: "knowledge.ft8-domain-sequence",
      key_key: "knowledge.ft8-tip-key-sequence",
    },
    Ft8TipDomain::Log => TipMeta {
      label_key: "radio.log",
      key_key: "knowledge.ft8-tip-key-log",
    },
  }
}

/// 概念计数（复用现代数字模式页的 `{} 概念`）。
pub(super) fn concept_count_text(count: usize) -> String {
  tp("knowledge.mdm-concept-count", count, &[&count.to_string()])
}

/// 频点计数（中性词条，与常用频率页共用）。
pub(super) fn freq_count_text(count: usize) -> String {
  tp("knowledge.freq-count", count, &[&count.to_string()])
}

/// 操作要点计数（复用 CW 操作页的 `{} 条要点`）。
pub(super) fn tip_count_text(count: usize) -> String {
  tp("knowledge.cw-tip-count", count, &[&count.to_string()])
}

/// 工具计数。
pub(super) fn tool_count_text(count: usize) -> String {
  tp("knowledge.ft8-tool-count", count, &[&count.to_string()])
}

/// 页头等宽后缀：`15 S / 7.5 S · WEAK SIGNAL`（周期由 core 的 `SlotSpec` 派生）。
pub(super) fn title_en_text() -> String {
  tf(
    "knowledge.ft8-title-en",
    &[
      &period_label(slot_clock::FT8.period_ms, decimal_comma()),
      &period_label(slot_clock::FT4.period_ms, decimal_comma()),
    ],
  )
}

/// 时隙盘图例：`FT8 · 15 s ×4`（周期与格数都由 core 派生）。
pub(super) fn wheel_legend_ft8() -> String {
  tf(
    "knowledge.ft8-wheel-ft8",
    &[
      &period_label(slot_clock::FT8.period_ms, decimal_comma()),
      &minute_cells(&slot_clock::FT8).to_string(),
    ],
  )
}

/// 时隙盘图例：`FT4 · 7.5 s ×8`。
pub(super) fn wheel_legend_ft4() -> String {
  tf(
    "knowledge.ft8-wheel-ft4",
    &[
      &period_label(slot_clock::FT4.period_ms, decimal_comma()),
      &minute_cells(&slot_clock::FT4).to_string(),
    ],
  )
}

/// 时隙盘图例第三行：`60 秒 · 指针在 8 s`。
pub(super) fn wheel_legend_head() -> String {
  tf("knowledge.ft8-wheel-head", &[&WHEEL_HAND_SECS.to_string()])
}

/// 主时基面板头：`2 模式 · 100 ms 刷新 · UTC 对齐`。
pub(super) fn time_meta_text() -> String {
  tf(
    "knowledge.ft8-time-meta",
    &[&FT8_SLOT_MODES.len().to_string(), &TICK_MS.to_string()],
  )
}

/// QSO 序列台面板头：`6 步剧本 · 7 种报文 · 3 次发射`。
pub(super) fn bench_meta_text() -> String {
  tf(
    "knowledge.ft8-bench-meta",
    &[
      &SCRIPT_STEPS.to_string(),
      &KINDS.len().to_string(),
      &MY_TURNS.to_string(),
    ],
  )
}

/// 通联记录计数（复用 `{} 条`）。
pub(super) fn log_count_text(count: usize) -> String {
  tp("exam.formula-item-count", count, &[&count.to_string()])
}

/// 候选报文种类计数：`7 种报文`。
pub(super) fn choices_count_text(count: usize) -> String {
  tf("knowledge.ft8-choices-count", &[&count.to_string()])
}

/// 双模式盘面板头：`2 模式 + 2 个前置条件`（都由 `FT8_PLATE_META` 派生）。
pub(super) fn plates_meta_text() -> String {
  let modes = FT8_PLATE_META
    .iter()
    .filter(|meta| meta.kind.is_mode())
    .count();
  let prerequisites = FT8_PLATE_META.len() - modes;
  let modes_text = mode_count_text(modes);
  let prerequisites_text = tp(
    "knowledge.ft8-prereq-count",
    prerequisites,
    &[&prerequisites.to_string()],
  );
  tf(
    "knowledge.ft8-modes-meta",
    &[&modes_text, &prerequisites_text],
  )
}

/// 一条概念的周期标签：模式盘把 core 的周期秒数填进模板，前置卡直接翻译。
pub(super) fn plate_cycle_text(index: usize) -> String {
  let text = &PLATE_TEXT[index];
  let period = match FT8_PLATE_META[index].kind {
    Ft8PlateKind::Ft8 => Some(&slot_clock::FT8),
    Ft8PlateKind::Ft4 => Some(&slot_clock::FT4),
    _ => None,
  };
  match period {
    Some(spec) => tf(
      text.cycle_key,
      &[&period_label(spec.period_ms, decimal_comma())],
    ),
    None => t(text.cycle_key),
  }
}

/// 一条概念的图示标签：模式盘填 core 的音数，前置卡直接翻译。
pub(super) fn plate_glyph_label(index: usize) -> String {
  let text = &PLATE_TEXT[index];
  match FT8_PLATE_META[index].tones {
    Some(tones) => tf(text.glyph_key, &[&tones.to_string()]),
    None => t(text.glyph_key),
  }
}

/// 前置卡的大字读数（模式盘没有，返回 `None` 时画音梳）。
pub(super) fn plate_big_text(index: usize) -> Option<String> {
  PLATE_TEXT[index].big_key.map(t)
}

/// 一条概念的关键词 chip 文本。
pub(super) fn plate_keys(index: usize) -> Vec<String> {
  PLATE_TEXT[index].keys.iter().map(|key| t(key)).collect()
}

/// 频段尺面板头：`11 个频点 · USB · 1.840 → 144.174 MHz`（首尾频点取自 core）。
pub(super) fn bands_meta_text() -> String {
  let count = FT8_FREQS.len().to_string();
  let usb = t("knowledge.ft8-usb");
  let first = FT8_FREQS
    .first()
    .map_or("", |(freq, _)| ham_web_core::ft8::freq_mhz(freq));
  let last = FT8_FREQS
    .last()
    .map_or("", |(freq, _)| ham_web_core::ft8::freq_mhz(freq));
  tf("knowledge.ft8-bands-meta", &[&count, &usb, first, last])
}

/// 单列和双列共用升序提示。
pub(super) fn bands_foot_text() -> String {
  tf("knowledge.ft8-bands-foot", &[&FT8_FREQS.len().to_string()])
}

/// 频段尺两列的分界：左列读完后读右列（11 个频点 → 左 6 右 5）。
pub(super) fn band_split() -> usize {
  FT8_FREQS.len().div_ceil(2)
}

/// 开台四检面板头：`4 项 · 模式 / 电平 / 序列 / 日志`（条数与操作域都从 core 派生）。
pub(super) fn checks_meta_text() -> String {
  let count = FT8_TIPS.len().to_string();
  let domains = FT8_TIP_DOMAINS
    .into_iter()
    .map(|domain| t(tip_meta(domain).label_key))
    .collect::<Vec<_>>()
    .join(" / ");
  tf("knowledge.ft8-checks-meta", &[&count, &domains])
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn counts_and_meta_derive_from_the_core_tables() {
    let counts = [
      concept_count_text(FT8_CONCEPTS.len()),
      freq_count_text(FT8_FREQS.len()),
      tip_count_text(FT8_TIPS.len()),
      tool_count_text(FT8_TOOLS.len()),
    ];
    assert_eq!(counts.join(" · "), "4 概念 · 11 频点 · 4 条要点 · 2 个工具");
    assert_eq!(title_en_text(), "15 S / 7.5 S · WEAK SIGNAL");
    assert_eq!(wheel_legend_ft8(), "FT8 · 15 s ×4");
    assert_eq!(wheel_legend_ft4(), "FT4 · 7.5 s ×8");
    assert_eq!(wheel_legend_head(), "60 秒 · 指针在 8 s");
    assert_eq!(time_meta_text(), "2 模式 · 100 ms 刷新 · UTC 对齐");
    assert_eq!(bench_meta_text(), "6 步剧本 · 7 种报文 · 3 次发射");
    assert_eq!(choices_count_text(KINDS.len()), "7 种报文");
    assert_eq!(log_count_text(2), "2 条");
    assert_eq!(plates_meta_text(), "2 模式 + 2 个前置条件");
    assert_eq!(bands_meta_text(), "11 个频点 · USB · 1.840 → 144.174 MHz");
    assert_eq!(bands_foot_text(), "11 个频点按频率从低到高排列。");
    assert_eq!(checks_meta_text(), "4 项 · 模式 / 电平 / 序列 / 日志");
    assert_eq!(band_split(), 6);
    assert_eq!(FT8_FREQS.len() - band_split(), 5);
  }

  #[test]
  fn plate_texts_derive_from_meta() {
    assert_eq!(plate_cycle_text(0), "15 s 周期");
    assert_eq!(plate_cycle_text(1), "7.5 s 快速版");
    assert_eq!(plate_cycle_text(2), "UTC 对齐");
    assert_eq!(plate_cycle_text(3), "收发软件");
    assert_eq!(plate_glyph_label(0), "8 音 · 音间隔 6.25Hz");
    assert_eq!(plate_glyph_label(1), "4 音 · 半周期");
    assert_eq!(plate_glyph_label(2), "允许误差 · NTP");
    assert_eq!(plate_glyph_label(3), "连接 · 声卡 + CAT");
    assert_eq!(plate_big_text(0), None);
    assert_eq!(plate_big_text(1), None);
    assert_eq!(plate_big_text(2).as_deref(), Some("≤1 s"));
    assert_eq!(plate_big_text(3).as_deref(), Some("CAT"));
    assert_eq!(plate_keys(0).len(), 5);
    assert_eq!(plate_keys(1), ["比赛", "快速交换"]);
    assert_eq!(plate_keys(2), ["NTP", "1 秒以内", "约 2 秒解不出"]);
    assert_eq!(plate_keys(3), ["声卡", "CAT 控制"]);
  }

  #[test]
  fn meta_tables_stay_aligned_with_the_core_tables() {
    assert_eq!(PLATE_TEXT.len(), FT8_CONCEPTS.len());
    let keys = PLATE_TEXT
      .iter()
      .flat_map(|text| {
        std::iter::once(text.cycle_key)
          .chain(std::iter::once(text.glyph_key))
          .chain(text.big_key)
          .chain(text.keys.iter().copied())
      })
      .chain(
        FT8_TIP_DOMAINS
          .into_iter()
          .map(tip_meta)
          .flat_map(|meta| [meta.label_key, meta.key_key]),
      )
      .chain([
        "knowledge.ft8-title",
        "knowledge.ft8-kicker",
        "knowledge.ft8-title-en",
        "knowledge.ft8-scope",
        "knowledge.freq-count",
        "knowledge.ft8-tool-count",
        "knowledge.ft8-wheel-center",
        "knowledge.ft8-wheel-cap",
        "knowledge.ft8-wheel-ft8",
        "knowledge.ft8-wheel-ft4",
        "knowledge.ft8-wheel-head",
        "knowledge.ft8-wheel-note",
        "knowledge.ft8-time-panel",
        "knowledge.ft8-time-meta",
        "knowledge.ft8-utc-label",
        "knowledge.ft8-live-rate",
        "knowledge.ft8-utc-note",
        "knowledge.ft8-remain-label",
        "knowledge.ft8-seconds-unit",
        "knowledge.ft8-bench-panel",
        "knowledge.ft8-bench-meta",
        "knowledge.ft8-roles-label",
        "knowledge.ft8-scenario-report-label",
        "knowledge.ft8-scenario-report-note",
        "knowledge.ft8-log-panel",
        "knowledge.ft8-log-foot",
        "knowledge.ft8-turn-panel",
        "knowledge.ft8-turn-meta",
        "knowledge.ft8-choices-count",
        "knowledge.ft8-verdict-wrong",
        "knowledge.ft8-verdict-score",
        "knowledge.ft8-practice-foot",
        "knowledge.ft8-modes-panel",
        "knowledge.ft8-modes-meta",
        "knowledge.ft8-prereq-count",
        "knowledge.ft8-plates-foot",
        "knowledge.ft8-bands-panel",
        "knowledge.ft8-bands-meta",
        "knowledge.ft8-usb",
        "knowledge.ft8-vhf-mark",
        "knowledge.ft8-band-foot",
        "knowledge.ft8-bands-foot",
        "knowledge.ft8-checks-panel",
        "knowledge.ft8-checks-meta",
        "knowledge.ft8-domain-sequence",
        "knowledge.ft8-checks-foot",
      ]);
    for key in keys {
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
    }
    assert_eq!(t("knowledge.ft8-title"), "FT8 / FT4");
    assert_eq!(t("knowledge.ft8-usb"), "USB");
  }

  #[test]
  fn footnotes_keep_only_reader_facing_caveats() {
    let wheel = t("knowledge.ft8-wheel-note");
    assert!(wheel.contains("不是原子钟"));
    assert!(!wheel.contains("取自") && !wheel.contains("静态快照"));
    let plates = t("knowledge.ft8-plates-foot");
    assert!(plates.contains("不是频谱"));
    assert!(!plates.contains("原文") && !plates.contains("照录") && !plates.contains("core"));
    let bands = t("knowledge.ft8-band-foot");
    assert!(bands.contains("HF") && !bands.contains("core"));
    let checks = t("knowledge.ft8-checks-foot");
    assert!(checks.contains("扫读") && checks.contains("第 3 条"));
    assert!(!checks.contains("逐字照录"));
    let scope = t("knowledge.ft8-scope");
    assert!(!scope.contains("页尾") && !scope.contains("路由外壳"));
  }
}
