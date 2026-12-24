//! 天线型式（现代风）：按设计板 `pg_antennas` 落成 S9「天线型谱」（ANTENNA TYPE ATLAS）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 `21 型式 · 6 族 · 6 条理论要点` /
//! 副标题 / 范围说明 + 360px 增益量级尺）→ 4 项读数 → 01 六族 21 型型式册（图例 +
//! 6 个族组 + 21 张卡片：96×64 简图屏框、名称 / 缩写 / 适用、增益原文 + 同刻度轨、简述）
//! → 02 四问用途索引（点名称跳到对应卡片并高亮 1.6s）→ 03 六条理论要点（原文 + 公式片段）。
//!
//! 数据口径：21 种型式、6 条要点、6 族分组、用途索引与增益区间归类来自
//! `ham_web_core::antennas`（编译期常量）；中文原文经 `kt_tracked` 走知识库词典。
//! 页头尺、卡片轨、族级跨度与用途索引都是呈现派生；计数由数组长度派生。
//! 页面没有筛选 / 搜索 / 存储 / 请求；页尾「自测 3 题」与「相关主题」由路由外壳追加，
//! 设计板专用的 04 页尾 / 版式状态 / 数据契约 / 族级参考面板与页头签名徽标不进产品页。

mod antenna_card;
mod family_group;
mod gain_bars;
mod gain_row;
mod gain_ruler;
mod head;
mod legend_bar;
mod page;
mod pick_button;
mod pick_panel;
mod pick_row;
mod readout;
mod readouts;
mod register_panel;
mod theory_item;
mod theory_panel;

use ham_web_core::antennas::{
  ANTENNA_FAMILIES, ANTENNA_PICKS, ANTENNA_THEORY, ANTENNAS, GAIN_DOMAIN_HI, GAIN_DOMAIN_LO,
  antenna_pick_count, family_gain_span, format_gain_span, gain_pct,
};

use crate::i18n::{pair, t, tf, tp, tp_around};
use crate::util::{document, focus_and_scroll_centered};

pub(crate) use page::ModernAntennasPage;

/// 六族文字键（顺序与 `ANTENNA_FAMILIES` 一致）：族名 / 量级尺短名 / 英文小标 / 族说明。
/// 参考基准的族名与短名相同，共用 `knowledge.an-fam-ref`。
pub(super) const FAMILY_META: [(&str, &str, &str, &str); 6] = [
  (
    "knowledge.an-fam-dipole",
    "knowledge.an-fam-dipole-short",
    "knowledge.an-fam-dipole-en",
    "knowledge.an-fam-dipole-note",
  ),
  (
    "knowledge.an-fam-vertical",
    "knowledge.an-fam-vertical-short",
    "knowledge.an-fam-vertical-en",
    "knowledge.an-fam-vertical-note",
  ),
  (
    "knowledge.an-fam-directional",
    "knowledge.an-fam-directional-short",
    "knowledge.an-fam-directional-en",
    "knowledge.an-fam-directional-note",
  ),
  (
    "knowledge.an-fam-loop",
    "knowledge.an-fam-loop-short",
    "knowledge.an-fam-loop-en",
    "knowledge.an-fam-loop-note",
  ),
  (
    "knowledge.an-fam-travel",
    "knowledge.an-fam-travel-short",
    "knowledge.an-fam-travel-en",
    "knowledge.an-fam-travel-note",
  ),
  (
    "knowledge.an-fam-ref",
    "knowledge.an-fam-ref",
    "knowledge.an-fam-ref-en",
    "knowledge.an-fam-ref-note",
  ),
];

/// 用途索引四问的标题与注释词条键（顺序与 `ANTENNA_PICKS` 一致）。
pub(super) const PICK_META: [(&str, &str); 4] = [
  (
    "knowledge.an-pick-direction-q",
    "knowledge.an-pick-direction-note",
  ),
  ("knowledge.an-pick-space-q", "knowledge.an-pick-space-note"),
  (
    "knowledge.an-pick-portable-q",
    "knowledge.an-pick-portable-note",
  ),
  ("knowledge.an-pick-rx-q", "knowledge.an-pick-rx-note"),
];

/// 六条理论要点的公式片段词条键（顺序与 `ANTENNA_THEORY` 一致）。
pub(super) const FORMULA_KEYS: [&str; 6] = [
  "knowledge.an-formula-1",
  "knowledge.an-formula-2",
  "knowledge.an-formula-3",
  "knowledge.an-formula-4",
  "knowledge.an-formula-5",
  "knowledge.an-formula-6",
];

const _: () = assert!(FAMILY_META.len() == ANTENNA_FAMILIES.len());
const _: () = assert!(PICK_META.len() == ANTENNA_PICKS.len());
const _: () = assert!(FORMULA_KEYS.len() == ANTENNA_THEORY.len());

/// 型式表的缩写只含 ASCII 字母、数字和连字符，单测守住锚点合法且唯一。
pub(super) fn card_id(abbr: &str) -> String {
  let mut id = format!("an-{abbr}");
  id.make_ascii_lowercase();
  id
}

/// 不写 URL hash；只有目标卡片存在时才触发高亮。
pub(super) fn focus_card(abbr: &str) -> bool {
  let Some(element) = document().get_element_by_id(&card_id(abbr)) else {
    return false;
  };
  focus_and_scroll_centered(&element);
  true
}

/// 增益区间条的位置与宽度（两位小数，与设计板 `toFixed(2)` 同口径）。
pub(super) fn bar_range_style(lo: f64, hi: f64) -> String {
  format!(
    "left:{:.2}%;width:{:.2}%",
    gain_pct(lo),
    gain_pct(hi) - gain_pct(lo)
  )
}

/// 页根上的零线位置变量：0 dBi 在 -25…+30 dBi 刻度上的百分比（45.45%）。
pub(super) fn zero_percent_style() -> String {
  format!("--an-zero:{:.2}%", gain_pct(0.0))
}

/// 刻度域文本：`-25…+30 dBi`。
pub(super) fn domain_range() -> String {
  format!("{GAIN_DOMAIN_LO}…{GAIN_DOMAIN_HI:+} dBi")
}

/// 刻度域端点（不带单位与加号外的前缀）：`-25…+30`。
fn domain_span() -> String {
  format!("{GAIN_DOMAIN_LO}…{GAIN_DOMAIN_HI:+}")
}

/// 量级尺头右侧的范围：`-25 … +30 dBi`。
pub(super) fn domain_range_head() -> String {
  format!("{GAIN_DOMAIN_LO} … {GAIN_DOMAIN_HI:+} dBi")
}

/// 型式计数（页头）：`21 型式`。
pub(super) fn type_total_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.an-type-total", count, &[&n])
}

/// 型式计数（族头 / 正册）：`21 型`。
pub(super) fn type_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.an-type-count", count, &[&n])
}

/// 族计数：`6 族`。
pub(super) fn family_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.an-family-count", count, &[&n])
}

/// 要点计数（页头）：`6 条理论要点`。
pub(super) fn theory_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.an-theory-count", count, &[&n])
}

/// 要点计数（03 面板 meta）：`6 条`（复用公式页的通用「条」词条）。
pub(super) fn theory_meta_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.formula-item-count", count, &[&n])
}

/// 从「{} 量词」词条里取占位符后的单位词（`型` / `族` / `条` 及英西语复数）。
pub(super) fn count_unit(key: &str, count: usize) -> String {
  tp_around(key, count).1.trim().to_owned()
}

/// 页头范围说明：范围 + 族与刻度读法 + 相邻专题指向（设计期说明已清理）。
pub(super) fn scope_text() -> String {
  let types = ANTENNAS.len().to_string();
  let theory = ANTENNA_THEORY.len().to_string();
  let families = ANTENNA_FAMILIES.len().to_string();
  let counts = ANTENNA_FAMILIES
    .iter()
    .map(|family| family.abbrs.len().to_string())
    .collect::<Vec<_>>()
    .join(" / ");
  let span = domain_span();
  tf(
    "knowledge.an-scope",
    &[&types, &theory, &families, &counts, &span],
  )
}

/// 01 面板口径：`6 族 · 21 型 · 全部示意简图`。
pub(super) fn register_meta_text() -> String {
  let families = family_count_text(ANTENNA_FAMILIES.len());
  let types = type_count_text(ANTENNAS.len());
  let suffix = t("knowledge.an-register-meta-suffix");
  pair(&pair(&families, &types), &suffix)
}

/// 01 面板开头说明（族数由 `ANTENNA_FAMILIES` 派生）。
pub(super) fn register_intro_text() -> String {
  let families = ANTENNA_FAMILIES.len().to_string();
  tf("knowledge.an-register-intro", &[&families])
}

/// 01 图例右端读法：`色 = 族 · 共用 -25…+30 dBi：条 = 区间 · 点 = 单值`。
pub(super) fn legend_note_text() -> String {
  let lo = GAIN_DOMAIN_LO.to_string();
  let hi = GAIN_DOMAIN_HI.to_string();
  tf("knowledge.an-legend-note", &[&lo, &hi])
}

/// 族级增益跨度文本（`2–2.15 dBi`、`0 dBi`）；只有相对增量的族写「相对 +3 dB」。
pub(super) fn family_span_text(index: usize) -> String {
  ANTENNA_FAMILIES
    .get(index)
    .and_then(family_gain_span)
    .map_or_else(
      || t("knowledge.an-family-relative"),
      |(lo, hi)| format_gain_span(lo, hi),
    )
}

/// 族级增益跨度 + 条数补充（`型 · 增益 2–2.15 dBi`，条数另由 `<b>` 显示）。
pub(super) fn family_meta_text(index: usize) -> String {
  let count = ANTENNA_FAMILIES
    .get(index)
    .map_or(0, |family| family.abbrs.len());
  let span = family_span_text(index);
  tp("knowledge.an-fam-meta", count, &[&span])
}

/// 族导览短名（量级尺行标与读数小注用）。
pub(super) fn family_short_text(index: usize) -> String {
  let key = FAMILY_META
    .get(index)
    .map_or("knowledge.an-fam-ref", |meta| meta.1);
  t(key)
}

/// 族名（族组头与图例用）。
pub(super) fn family_name_text(index: usize) -> String {
  let key = FAMILY_META
    .get(index)
    .map_or("knowledge.an-fam-ref", |meta| meta.0);
  t(key)
}

/// 量级尺与读屏名共用的逐族短语：`基础偶极 5 型约 2–2.15 dBi`。
fn ruler_family_phrase(index: usize) -> String {
  let count = ANTENNA_FAMILIES
    .get(index)
    .map_or(0, |family| family.abbrs.len());
  let n = count.to_string();
  let name = family_short_text(index);
  let span = family_span_text(index);
  tp("knowledge.an-ruler-aria-fam", count, &[&name, &n, &span])
}

/// 量级尺的完整读屏说明（横轴范围、6 族量级、区间是量级提示、阵列不落尺）。
pub(super) fn ruler_aria_text() -> String {
  let phrases: [_; ANTENNA_FAMILIES.len()] = std::array::from_fn(ruler_family_phrase);
  tf(
    "knowledge.an-ruler-aria",
    &phrases.each_ref().map(String::as_str),
  )
}

/// 读数 1 的小注：`6 族 · 全表`。
pub(super) fn readout_types_sub() -> String {
  let families = ANTENNA_FAMILIES.len().to_string();
  tf("knowledge.an-readout-types-sub", &[&families])
}

/// 读数 2 的小注：`基础偶极 → 参考基准`。
pub(super) fn readout_families_sub() -> String {
  let Some(last) = ANTENNA_FAMILIES.len().checked_sub(1) else {
    return String::new();
  };
  let first = family_short_text(0);
  let last = family_short_text(last);
  tf("knowledge.an-readout-families-sub", &[&first, &last])
}

/// 简图的无障碍名称：`半波偶极天线示意简图`。
pub(super) fn sketch_aria_text(name: &str) -> String {
  tf("knowledge.an-sketch-aria", &[name])
}

/// 用途索引跳转按钮的无障碍名（包含可见的名称与缩写，避免名称不匹配）。
pub(super) fn jump_aria_text(name: &str, abbr: &str) -> String {
  tf("knowledge.an-jump-aria", &[name, abbr])
}

/// 02 面板口径：问题数与跳转入口数。
pub(super) fn picker_meta_text() -> String {
  let questions = ANTENNA_PICKS.len().to_string();
  let q = tp(
    "knowledge.an-picker-q-count",
    ANTENNA_PICKS.len(),
    &[&questions],
  );
  let count = antenna_pick_count();
  let jump = tp(
    "knowledge.an-picker-jump-count",
    count,
    &[&count.to_string()],
  );
  pair(&q, &jump)
}

/// 03 面板开头说明（要点数由 `ANTENNA_THEORY` 派生）。
pub(super) fn theory_intro_text() -> String {
  let count = ANTENNA_THEORY.len().to_string();
  tf("knowledge.an-theory-intro", &[&count])
}

#[cfg(test)]
mod tests {
  use ham_web_core::antennas::ANTENNA_THEORY_FORMULAS;

  use super::*;
  use crate::i18n::t;

  #[test]
  fn counts_and_notes_derive_from_the_core_tables() {
    assert_eq!(type_total_text(ANTENNAS.len()), "21 型式");
    assert_eq!(type_count_text(ANTENNAS.len()), "21 型");
    assert_eq!(family_count_text(ANTENNA_FAMILIES.len()), "6 族");
    assert_eq!(theory_count_text(ANTENNA_THEORY.len()), "6 条理论要点");
    assert_eq!(theory_meta_text(ANTENNA_THEORY.len()), "6 条");
    assert_eq!(count_unit("knowledge.an-type-count", 21), "型");
    assert_eq!(count_unit("knowledge.an-family-count", 6), "族");
    assert_eq!(count_unit("exam.formula-item-count", 6), "条");
    assert_eq!(register_meta_text(), "6 族 · 21 型 · 全部示意简图");
    assert_eq!(family_meta_text(0), "型 · 增益 2–2.15 dBi");
    assert_eq!(family_meta_text(5), "型 · 增益 0 dBi");
    // 只有相对增值的族（当前数据没有）按设计板写「相对 +3 dB」，不留空跨度。
    assert_eq!(family_span_text(usize::MAX), "相对 +3 dB");
    assert_eq!(picker_meta_text(), "4 问 · 16 个跳转入口");
    assert_eq!(readout_types_sub(), "6 族 · 全表");
    assert_eq!(readout_families_sub(), "从基础偶极到参考基准");
    assert_eq!(domain_range(), "-25…+30 dBi");
    assert_eq!(domain_range_head(), "-25 … +30 dBi");
    assert_eq!(zero_percent_style(), "--an-zero:45.45%");
    assert_eq!(
      scope_text(),
      "只做型式速查：列出 21 种常见业余天线型式的示意简图、增益参考、典型用途与简述，加 6 条天线理论要点。型式按 6 族（5 / 3 / 5 / 3 / 4 / 1）排列；增益以每条原文为准，尺上的区间只是把文本中的量级画在同一条 -25…+30 dBi 轴上。极化、馈线、阵列与天线理论分别属于 /polarization、/feedline、/antenna-array、/antenna-theory。"
    );
    assert_eq!(
      ruler_aria_text(),
      "增益量级尺：横轴 -25 到 +30 dBi。基础偶极 5 型约 2–2.15 dBi；全向垂直 3 型约 -5–4 dBi；定向增益 5 型约 5–30 dBi；环与接收 3 型约 -25–3 dBi；行波长线 4 型约 -10–20 dBi；参考基准 1 型约 0 dBi。区间只表示增益量级，每条原文见下方卡片。天线阵列 +3 dB 是相对增量，不落尺。"
    );
  }

  #[test]
  fn card_ids_match_the_design_board_slugs() {
    assert_eq!(card_id("Inv-V"), "an-inv-v");
    assert_eq!(card_id("J-Pole"), "an-j-pole");
    assert_eq!(card_id("FoldDP"), "an-folddp");
    assert_eq!(card_id("K9AY"), "an-k9ay");
    let mut seen = std::collections::HashSet::new();
    for entry in ANTENNAS {
      let id = card_id(entry.abbr);
      assert!(seen.insert(id.clone()), "重复的卡片锚点：{id}");
      assert!(id.starts_with("an-"), "{id}");
      assert!(
        id.chars()
          .all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-'),
        "{id}"
      );
    }
  }

  #[test]
  fn bar_styles_use_two_decimals() {
    assert_eq!(crate::kit_modern::left_style(gain_pct(2.15)), "left:49.36%");
    assert_eq!(bar_range_style(0.0, 3.0), "left:45.45%;width:5.45%");
    assert_eq!(bar_range_style(-25.0, -15.0), "left:0.00%;width:18.18%");
  }

  #[test]
  fn formula_keys_match_the_core_substrings() {
    for ((_, desc), (key, core_formula)) in ANTENNA_THEORY
      .iter()
      .zip(FORMULA_KEYS.iter().zip(ANTENNA_THEORY_FORMULAS))
    {
      let formula = t(key);
      assert_eq!(formula, core_formula, "{key}");
      assert!(desc.contains(core_formula), "{key}");
    }
  }

  #[test]
  fn reader_copy_has_no_design_notes() {
    for key in [
      "knowledge.an-scope",
      "knowledge.an-register-intro",
      "knowledge.an-legend-note",
      "knowledge.an-ruler-foot",
      "knowledge.an-ruler-aria",
      "knowledge.an-picker-intro",
      "knowledge.an-theory-intro",
      "knowledge.an-relative-row",
    ] {
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
      for forbidden in [
        "逐字照录",
        "照录",
        "core",
        "派生",
        "路由外壳",
        "页尾",
        "版式状态",
        "数据契约",
        "STATIC",
        "SIG ·",
      ] {
        assert!(
          !text.contains(forbidden),
          "{key} 含设计期说明「{forbidden}」：{text}"
        );
      }
    }
  }
}
