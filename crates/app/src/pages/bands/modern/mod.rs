//! 频谱波段划分表（现代风）：按设计板 `pg_bands` 落成 S9「频谱总账」（SPECTRUM LEDGER）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 `14 带 · 40 条业余划分 ·
//! 24 条卫星划分 · 24 条脚注` / 副标题 / 范围说明 + 340px 十进制谱）→ 4 项读数 →
//! 01 划分正册（7 带 40 条 + 24 条脚注随首次引用展开）→ 02 空带 7 带 →
//! 03 脚注索引 24 条 → 04 频率 ↔ 波段换算（4 选 1）→ 溯源。
//! 页尾「自测 3 题」与「相关主题」仍由路由外壳追加。
//!
//! 数据口径：14 带、40 条业余划分、24 条脚注与 12 个换算波段全部来自
//! `ham_web_core::bands`（编译期常量）；中文原文经 `kt_tracked` 走知识库词典。
//! 十进制谱、带内位置轨、首次引用 / 引用次数、使用状态计数与选项都是呈现派生，
//! 原文整句仍完整显示；所有计数由数组长度派生。页面没有筛选 / 搜索 / 存储 / 请求；
//! 设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板与页头签名徽标不进产品页。

mod alloc_row;
mod band_group;
mod decimal_ruler;
mod drill_option;
mod drill_panel;
mod empty_panel;
mod empty_row;
mod fn_index_panel;
mod fn_index_row;
mod footnote_ref;
mod head;
mod inline_notes;
mod legend_bar;
mod occupancy_rail;
mod page;
mod readout;
mod readouts;
mod register_panel;
mod remark_view;
mod ruler_row;
mod usage_badge;

use ham_web_core::bands::{
  BANDS, FOOTNOTES, Footnote, active_band_count, active_bands, allocation_count, band_range_labels,
  empty_bands, microwave_band_span, satellite_band_count, satellite_count,
};

use crate::data::kt_tracked;
use crate::i18n::{tf, tp};

pub(crate) use page::ModernBandsPage;

/// 各卡共用同一种文本闭包，减少视图泛型实例；词典到达后仍由视图重新取译文。
fn translated(text: &'static str) -> impl Fn() -> String {
  move || kt_tracked(text)
}

/// 带号计数：`14 带`（带复数）。
fn band_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.bd-band-count", count, &[&n])
}

/// 页头业余划分计数：`40 条业余划分`。
fn alloc_total_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.bd-alloc-total", count, &[&n])
}

/// 页头、正册与带组共用同一数量词，避免把划分条数误写成卫星数量。
fn sat_total_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.bd-sat-total", count, &[&n])
}

/// 页头脚注计数：`24 条脚注`。
fn note_total_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.bd-note-total", count, &[&n])
}

/// 十进制谱口径：`14 带 × 1 十进位`。
fn ruler_meta_text() -> String {
  let n = BANDS.len().to_string();
  tp("knowledge.bd-ruler-meta", BANDS.len(), &[&n])
}

/// 十进制谱的无障碍说明（带数量由常量派生）。
fn ruler_aria_text() -> String {
  let total = BANDS.len().to_string();
  let active = active_band_count().to_string();
  let sat = satellite_band_count().to_string();
  tf("knowledge.bd-ruler-aria", &[&total, &active, &sat])
}

/// 十进制谱图例：`业余 7 带`。
fn ruler_amateur_text() -> String {
  let count = active_band_count();
  let n = count.to_string();
  tp("knowledge.bd-ruler-amateur", count, &[&n])
}

/// 十进制谱图例：`卫星 5 带`。
fn ruler_sat_text() -> String {
  let count = satellite_band_count();
  let n = count.to_string();
  tp("knowledge.bd-ruler-sat", count, &[&n])
}

/// 十进制谱提示：`业余划分全部落在带 5–11（30 kHz–300 GHz）`。
fn ruler_hint_text() -> String {
  let active: Vec<_> = active_bands().collect();
  let (Some(first), Some(last)) = (active.first(), active.last()) else {
    return String::new();
  };
  let first_no = first.number.to_string();
  let last_no = last.number.to_string();
  let lo = band_range_labels(first.freq_range)
    .map(|(lo, _)| lo)
    .unwrap_or_default();
  let hi = band_range_labels(last.freq_range)
    .map(|(_, hi)| hi)
    .unwrap_or_default();
  tf("knowledge.bd-ruler-hint", &[&first_no, &last_no, &lo, &hi])
}

/// 微波括号：`微波 9–12`。
fn ruler_mw_text() -> String {
  let Some((first, last)) = microwave_band_span() else {
    return String::new();
  };
  let span = format!("{first}–{last}");
  tf("knowledge.bd-ruler-mw", &[&span])
}

/// 读数小注：带号范围。
fn readout_band_note() -> String {
  let Some(first) = BANDS.first() else {
    return String::new();
  };
  let Some(last) = BANDS.last() else {
    return String::new();
  };
  let lo = first.number.to_string();
  let hi = last.number.to_string();
  tf("knowledge.bd-readout-band-note", &[&lo, &hi])
}

/// 读数小注：有划分的带数（带复数）。
fn readout_alloc_note() -> String {
  let count = active_band_count();
  let n = count.to_string();
  tp("knowledge.bd-readout-alloc-note", count, &[&n])
}

/// 读数小注：有卫星划分的带数（带复数）。
fn readout_sat_note() -> String {
  let count = satellite_band_count();
  let n = count.to_string();
  tp("knowledge.bd-readout-sat-note", count, &[&n])
}

/// 卫星划分是业余划分的子集，不另行相加。
fn register_meta_text() -> String {
  let active = band_count_text(active_band_count());
  let count = allocation_count();
  let alloc = tp("knowledge.bd-alloc-unit", count, &[&count.to_string()]);
  let sat = sat_total_text(satellite_count());
  tf("knowledge.bd-register-meta", &[&active, &alloc, &sat])
}

/// 划分条数词条在 `{}` 处的后缀部分（给组头的大号数字 += 单位用）。
fn band_alloc_suffix(count: usize) -> String {
  crate::i18n::tp_around("knowledge.bd-alloc-unit", count).1
}

/// 02 空带段首说明（带数由空带列表派生）。
fn empty_intro_text() -> String {
  let n = empty_bands().count().to_string();
  tf("knowledge.bd-empty-intro", &[&n])
}

/// 03 脚注索引段首说明（条数由 `FOOTNOTES` 派生）。
fn fn_intro_text() -> String {
  let n = FOOTNOTES.len().to_string();
  tf("knowledge.bd-fn-intro", &[&n])
}

/// 脚注引用次数：`引用 7 处`（带复数）。
fn fn_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.bd-fn-count", count, &[&n])
}

/// 04 换算面板口径：`4 选 1 · 12 个常用波段`。
fn drill_meta_text() -> String {
  let n = ham_web_core::bands::BAND_QUIZ_POOL.len().to_string();
  tf("knowledge.bd-drill-meta", &[&n])
}

/// 04 换算题面副标：`12 个常用波段 · 4 选 1`。
fn drill_sub_text() -> String {
  let n = ham_web_core::bands::BAND_QUIZ_POOL.len().to_string();
  tf("knowledge.bd-drill-sub", &[&n])
}

/// 脚注原文锚点 id（`5.64` → `md-bd-note-5-64`）。
fn footnote_anchor(code: &str) -> String {
  let slug: String = code
    .chars()
    .map(|c| if c.is_ascii_alphanumeric() { c } else { '-' })
    .collect();
  format!("md-bd-note-{slug}")
}

/// 按编号找脚注定文（24 条，线性查找足够）。
fn footnote_by_code(code: &str) -> Option<&'static Footnote> {
  FOOTNOTES.iter().find(|f| f.code == code)
}

/// 小测 freq 读数：整数频率去掉 `.0`（与像素风小测同一写法）。
fn freq_text(freq: f64) -> String {
  format!("{freq}")
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::i18n::t;
  use ham_web_core::bands::{BAND_QUIZ_POOL, usage_counts};

  #[test]
  fn counts_derive_from_the_core_tables() {
    assert_eq!(band_count_text(BANDS.len()), "14 带");
    assert_eq!(alloc_total_text(allocation_count()), "40 条业余划分");
    assert_eq!(sat_total_text(satellite_count()), "24 条卫星划分");
    assert_eq!(note_total_text(FOOTNOTES.len()), "24 条脚注");
    assert_eq!(ruler_meta_text(), "14 带 × 1 十进位");
    assert_eq!(ruler_amateur_text(), "业余 7 带");
    assert_eq!(ruler_sat_text(), "卫星 5 带");
    assert_eq!(
      ruler_hint_text(),
      "业余划分全部落在带 5–11（30 kHz–300 GHz）"
    );
    assert_eq!(ruler_mw_text(), "微波 9–12");
    assert_eq!(readout_band_note(), "带号 -1–12");
    assert_eq!(readout_alloc_note(), "7 带有划分");
    assert_eq!(readout_sat_note(), "5 带有卫星划分");
    assert_eq!(
      register_meta_text(),
      "7 带 · 40 条划分 · 其中 24 条卫星划分"
    );
    assert_eq!(band_alloc_suffix(4), " 条划分");
    assert_eq!(sat_total_text(1), "1 条卫星划分");
    assert_eq!(
      empty_intro_text(),
      "这 7 个带没有业余业务频段划分；带号、波长与频段字段照常列出，不以空白代替，属于微波的带仍标出徽标。"
    );
    assert_eq!(fn_count_text(7), "引用 7 处");
    assert_eq!(drill_meta_text(), "4 选 1 · 12 个常用波段");
    assert_eq!(drill_sub_text(), "12 个常用波段 · 4 选 1");
    assert_eq!(usage_counts(), [5, 3, 10, 22]);
    assert_eq!(BAND_QUIZ_POOL.len(), 12);
  }

  #[test]
  fn scope_and_footnotes_keep_only_reader_copy() {
    for key in [
      "knowledge.bd-scope",
      "knowledge.bd-register-foot",
      "knowledge.bd-fn-intro",
      "knowledge.bd-drill-intro",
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
        "BAND_PLANS",
        "版式状态",
        "数据契约",
      ] {
        assert!(
          !text.contains(forbidden),
          "{key} 含设计期说明「{forbidden}」：{text}"
        );
      }
    }
    assert!(!t("knowledge.bd-drill-intro").contains("band_quiz"));
    assert!(!t("knowledge.bd-empty-intro").contains("原文"));
  }

  #[test]
  fn anchors_and_frequency_text_are_stable() {
    assert_eq!(footnote_anchor("5.64"), "md-bd-note-5-64");
    assert_eq!(footnote_anchor("CHN4"), "md-bd-note-CHN4");
    assert_eq!(footnote_anchor("5.67A"), "md-bd-note-5-67A");
    assert_eq!(freq_text(14.1), "14.1");
    assert_eq!(freq_text(432.0), "432");
    assert!(footnote_by_code("CHN42").is_some());
    assert!(footnote_by_code("NOPE").is_none());
  }
}
