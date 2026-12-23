//! 极光通信（现代风）：按设计板 `pg_aurora` 落成 S9「极光椭圆台」。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 `6 概念 · 4 波段 · 4 指标 ·
//! 5 要点` / 副标题 / 范围说明 + 340px 极光椭圆仪与 Kp 0–9 刻度）→ 01 六概念卡
//! （编码 / 英文 / 术语 / 说明 / 读法键）→ 02 四行波段台（波段 / 频率 / 说明 /
//! 角色旗标）→ 03 四判据卡与判读链 → 04 五行操作要点。
//!
//! 数据口径：六条概念、四个波段、四条监测指标与五条要点全部来自
//! `ham_web_core::aurora::{AURORA_CONCEPTS, AURORA_BANDS, AURORA_FORECAST, AURORA_TIPS}`
//! （编译期常量）；中文原文与派生标签经 `kt_tracked` 走知识库词典。编码、英文名、
//! 读法键、波段角色、判据读数、判读链与椭圆形态只是呈现派生，原文整句仍完整显示；
//! 所有计数由数组长度派生。页面无输入 / 判分 / 筛选 / 存储 / 请求；页尾「自测 3 题」
//! 与「相关主题」仍由路由外壳追加；设计板专用的版式状态 / 数据契约 / 族级参考 /
//! 页尾位置面板与页头签名徽标不进产品页。

mod band_row;
mod bands_panel;
mod concept_card;
mod concepts_panel;
mod forecast_card;
mod forecast_panel;
mod head;
mod ops_panel;
mod oval;
mod page;
mod section;
mod tip_row;

use ham_web_core::aurora::{AU_CHAIN, AU_FORECAST_META, AURORA_BANDS, AURORA_FORECAST, band_span};

use crate::data::kt_tracked;
use crate::i18n::{tf, tp};

pub(crate) use page::ModernAuroraPage;

/// 各卡共用同一种文本闭包，减少视图泛型实例；词典到达后仍由视图重新取译文。
pub(super) fn translated(text: &'static str) -> impl Fn() -> String {
  move || kt_tracked(text)
}

/// 概念计数：`6 概念`（复用既有计数词条，带复数）。
pub(super) fn concept_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.mdm-concept-count", count, &[&n])
}

/// 波段计数：`4 波段`（带复数）。
pub(super) fn band_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.au-band-count", count, &[&n])
}

/// 监测指标计数：`4 指标`（带复数）。
pub(super) fn indicator_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.au-indicator-count", count, &[&n])
}

/// 要点计数：`5 要点`（复用既有计数词条，带复数）。
pub(super) fn tip_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.lc-tip-count", count, &[&n])
}

/// `6 条`（复用既有计数词条，带复数）。
pub(super) fn item_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.formula-item-count", count, &[&n])
}

/// 02 波段台面板口径：`4 个波段 · 50 → 432 MHz`（频率跨度由 `AURORA_BANDS` 派生；
/// 表异常时退回只给可读计数，不显示错误跨度）。
pub(super) fn bands_meta_text() -> String {
  let count = AURORA_BANDS.len();
  let n = count.to_string();
  let Some((lo, hi)) = band_span() else {
    return band_count_text(count);
  };
  let (lo, hi) = (lo.to_string(), hi.to_string());
  tp("knowledge.au-bands-meta", count, &[&n, &lo, &hi])
}

/// 03 预测与监测面板口径：`4 条判据`（带复数）。
pub(super) fn forecast_meta_text() -> String {
  let count = AURORA_FORECAST.len();
  let n = count.to_string();
  tp("knowledge.au-forecast-meta", count, &[&n])
}

/// 判读链的无障碍名：`判读链：太阳风速度 → Bz → Kp 指数 → 极光预报`。
pub(super) fn chain_aria_text() -> String {
  let names: Vec<String> = AU_CHAIN
    .iter()
    .map(|node| kt_tracked(AU_FORECAST_META[node.index].chain_name))
    .collect();
  tf(
    "knowledge.au-chain-aria",
    &[&names[0], &names[1], &names[2], &names[3]],
  )
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::i18n::t;
  use ham_web_core::aurora::{AURORA_CONCEPTS, AURORA_TIPS, text_count};

  #[test]
  fn counts_and_meta_derive_from_the_core_tables() {
    assert_eq!(concept_count_text(AURORA_CONCEPTS.len()), "6 概念");
    assert_eq!(band_count_text(AURORA_BANDS.len()), "4 波段");
    assert_eq!(indicator_count_text(AURORA_FORECAST.len()), "4 指标");
    assert_eq!(tip_count_text(AURORA_TIPS.len()), "5 要点");
    assert_eq!(item_count_text(6), "6 条");
    assert_eq!(bands_meta_text(), "4 个波段 · 50 → 432 MHz");
    assert_eq!(forecast_meta_text(), "4 条判据");
    assert_eq!(
      chain_aria_text(),
      "判读链：太阳风速度 → Bz → Kp 指数 → 极光预报"
    );
    assert_eq!(text_count(), 37);
  }

  #[test]
  fn scope_and_notes_keep_only_reader_facing_copy() {
    let texts = [
      ("knowledge.au-scope", t("knowledge.au-scope")),
      ("knowledge.au-lite-lat", t("knowledge.au-lite-lat")),
      ("knowledge.au-lite-storm", t("knowledge.au-lite-storm")),
      ("knowledge.au-lite-mhz", t("knowledge.au-lite-mhz")),
      ("knowledge.au-lite-aria", t("knowledge.au-lite-aria")),
      ("knowledge.au-inst-note", t("knowledge.au-inst-note")),
      ("knowledge.au-bands-axis", t("knowledge.au-bands-axis")),
      ("knowledge.au-bands-foot", t("knowledge.au-bands-foot")),
      (
        "knowledge.au-forecast-foot",
        t("knowledge.au-forecast-foot"),
      ),
    ];
    for (key, text) in texts {
      assert!(
        !text.trim().is_empty() && text != key && !text.contains("{}"),
        "{key} missing translation: {text}"
      );
      for forbidden in [
        "原文",
        "逐字",
        "照录",
        "core",
        "crates/",
        "派生",
        "单测",
        "本板",
        "路由外壳",
        "页尾",
        "STATIC",
        "SIG ·",
        "数据契约",
        "版式状态",
        "族级参考",
        "静态",
      ] {
        assert!(
          !text.contains(forbidden),
          "{key} contains design note '{forbidden}': {text}"
        );
      }
    }
  }
}
