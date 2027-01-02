//! 页面读数与面板说明的翻译：把 core 的层级 / 说明元数据接到三语词条，
//! 并在原文上派生出位数、示例码、短精度、用途、缩放格数与字位。
//!
//! 只在响应式闭包内取词（原地切换语言时可见与读屏文案一起更新）。

use ham_web_core::grid_system::{
  GRID_LEVEL_META, GRID_LEVELS, GRID_NOTE_META, GRID_NOTES, grid_axis_positions, grid_level_bit,
  grid_level_example, grid_locator_chars, grid_zoom_n, grid_zoom_numeric_count,
  grid_zoom_unknown_count,
};

use crate::data::kt_tracked;
use crate::i18n::{pair, t, tf, tf_parts, tp};
use crate::kit_modern::knowledge_parts;

/// 经度位与纬度位的扫读缩写（技术记号，各语言不译）。
pub(super) const AXIS_LON: &str = "LON";
pub(super) const AXIS_LAT: &str = "LAT";
/// 8 位扩展槽的占位小标（`EXT`）。
pub(super) const GHOST_EXT: &str = "EXT";
/// 第 4 级（8 位）的下标：core 没有示例，也没有数值细分。
pub(super) const GHOST_INDEX: usize = 3;

/// 层级名的词条键（顺序同 `GRID_LEVELS`）：字段与网格复用既有「中文释义唯一」的词条，
/// 后两级使用本页词条。
pub(super) const LEVEL_NAME_KEYS: [&str; GRID_LEVELS.len()] = [
  "knowledge.radiogram-field",
  "log.grid",
  "knowledge.gr-level-name-3",
  "knowledge.gr-level-name-4",
];

/// 短精度的词条键（顺序同 `GRID_LEVELS`）。
pub(super) const LEVEL_SHORT_KEYS: [&str; GRID_LEVELS.len()] = [
  "knowledge.gr-short-1",
  "knowledge.gr-short-2",
  "knowledge.gr-short-3",
  "knowledge.gr-short-4",
];

/// 用途短句的词条键（顺序同 `GRID_LEVELS`）；「最常用」复用既有词条。
pub(super) const LEVEL_USE_KEYS: [&str; GRID_LEVELS.len()] = [
  "knowledge.gr-use-1",
  "knowledge.dvn-tier-tag-t2",
  "knowledge.gr-use-3",
  "knowledge.gr-use-4",
];

const _: () = assert!(LEVEL_NAME_KEYS.len() == GRID_LEVELS.len());
const _: () = assert!(LEVEL_SHORT_KEYS.len() == GRID_LEVELS.len());
const _: () = assert!(LEVEL_USE_KEYS.len() == GRID_LEVELS.len());

/// 第 `index` 条层级的三段原文（位数 / 名称示例 / 精度与用途）。
pub(super) fn level(index: usize) -> (&'static str, &'static str, &'static str) {
  GRID_LEVELS.get(index).copied().unwrap_or(("", "", ""))
}

/// 第 `index` 条说明的原文。
pub(super) fn note(index: usize) -> &'static str {
  GRID_NOTES.get(index).copied().unwrap_or("")
}

/// 层级中文名（按语言）：`字段` / `网格` / `子网格` / `扩展精度`。
pub(super) fn level_name_text(index: usize) -> String {
  let key = LEVEL_NAME_KEYS
    .get(index)
    .copied()
    .unwrap_or(LEVEL_NAME_KEYS[0]);
  t(key)
}

/// 层级英文扫读标签（`FIELD` / `SQUARE` / `SUBSQUARE` / `EXTENDED`）。
pub(super) fn level_en_text(index: usize) -> &'static str {
  GRID_LEVEL_META.get(index).map_or("", |meta| meta.en)
}

/// 层级色相键（`accent` / `gold` / `blue` / `green`）。
pub(super) fn level_tone(index: usize) -> &'static str {
  GRID_LEVEL_META
    .get(index)
    .map_or("accent", |meta| meta.tone)
}

/// 4 位网格是否为通联交换的标准精度。
pub(super) fn level_is_standard(index: usize) -> bool {
  GRID_LEVEL_META.get(index).is_some_and(|meta| meta.standard)
}

/// 短精度：`20° × 10°` / `2° × 1°` / `5′ × 2.5′` / `更高精度`。
pub(super) fn level_short_text(index: usize) -> String {
  let key = LEVEL_SHORT_KEYS
    .get(index)
    .copied()
    .unwrap_or(LEVEL_SHORT_KEYS[0]);
  t(key)
}

/// 用途 / 量级短句：`覆盖大区域` / `最常用` / `约 9×5 km` / `卫星、测向`。
pub(super) fn level_use_text(index: usize) -> String {
  let key = LEVEL_USE_KEYS
    .get(index)
    .copied()
    .unwrap_or(LEVEL_USE_KEYS[0]);
  t(key)
}

/// 层级位数（`2` / `4` / `6` / `8`）。
pub(super) fn level_bit_text(index: usize) -> &'static str {
  grid_level_bit(index).unwrap_or("")
}

/// 位数单位（`位` / `chars` / `car.`）。
pub(super) fn bits_unit_text() -> String {
  t("knowledge.gr-bits-unit")
}

/// 带单位的位数（`2 位` / `2 characters` / `2 caracteres`），取自知识库词典。
pub(super) fn level_bits_count_text(index: usize) -> String {
  let bits = level(index).0;
  if bits.is_empty() {
    String::new()
  } else {
    kt_tracked(bits)
  }
}

/// 交换标准旗标与读屏词。
pub(super) fn standard_text() -> String {
  t("knowledge.gr-standard")
}

/// 层级示例码（`OM` / `OM89` / `OM89EW`）；8 位没有示例。
pub(super) fn level_example(index: usize) -> &'static str {
  grid_level_example(index).unwrap_or("")
}

/// 6 位示例码（`OM89EW`），由前三级示例码派生。
pub(super) fn locator_text() -> String {
  grid_locator_chars().map_or_else(String::new, |chars| chars.iter().collect())
}

/// 8 位比 6 位多出的位数（`2`）。
fn extra_count() -> usize {
  let total = level_bit_text(GHOST_INDEX)
    .parse::<usize>()
    .ok()
    .unwrap_or(0);
  total.saturating_sub(locator_text().chars().count())
}

/// 8 位扩展槽上的增量记号（`+2`）。
pub(super) fn ghost_extra_text() -> String {
  format!("+{}", extra_count())
}

/// 6 位码里的经度位（`1 · 3 · 5`）与纬度位（`2 · 4 · 6`）。
pub(super) fn axis_positions_text() -> (String, String) {
  grid_axis_positions(locator_text().chars().count())
}

/// 字位板的 `LON · LAT` 交替读法行（按 6 位字位派生）。
pub(super) fn axis_legend_text() -> String {
  let count = locator_text().chars().count();
  (0..count)
    .map(|index| if index % 2 == 0 { AXIS_LON } else { AXIS_LAT })
    .collect::<Vec<_>>()
    .join(" · ")
}

/// 第 `index` 组的第 `offset` 个字位（`O` / `M` / `8` / `9` / `E` / `W`）。
pub(super) fn pair_char_text(index: usize, offset: usize) -> String {
  grid_locator_chars()
    .and_then(|chars| chars.get(index * 2 + offset).copied())
    .map_or_else(String::new, |c| c.to_string())
}

/// 一组两个字符的读屏写法（`O M`）。
fn pair_chars_text(index: usize) -> String {
  format!("{} {}", pair_char_text(index, 0), pair_char_text(index, 1))
}

/// 字位组的读屏名（层级名 + 英文 + 两字符 + 短精度，标准级追加旗标）。
pub(super) fn pair_aria_text(index: usize) -> String {
  let name = level_name_text(index);
  let en = level_en_text(index);
  let chars = pair_chars_text(index);
  let short = level_short_text(index);
  let base = tf("knowledge.gr-pair-aria", &[&name, en, &chars, &short]);
  if level_is_standard(index) {
    pair(&base, &standard_text())
  } else {
    base
  }
}

/// 扩展精度槽的读屏名：明说 +2 位、未给示例。
pub(super) fn ghost_aria_text() -> String {
  let name = level_name_text(GHOST_INDEX);
  let en = level_en_text(GHOST_INDEX);
  let short = level_short_text(GHOST_INDEX);
  let note = no_example_text();
  let extra = extra_count().to_string();
  tf(
    "knowledge.gr-ghost-aria",
    &[&name, en, &extra, &short, &note],
  )
}

/// 字位拆解整组的读屏名。
pub(super) fn code_aria_text() -> String {
  let locator = locator_text();
  let extra = extra_count().to_string();
  tf("knowledge.gr-code-aria", &[&locator, &extra])
}

/// 01 面板口径：`OM89EW · 6 位示例 + 2 位扩展`（码与位数由 core 派生）。
pub(super) fn chars_meta_text() -> String {
  let locator = locator_text();
  let shown = locator.chars().count().to_string();
  let extra = extra_count().to_string();
  tf("knowledge.gr-chars-meta", &[&locator, &shown, &extra])
}

/// 01 面板脚注：8 位没有示例与细分规则。
pub(super) fn chars_foot_text() -> String {
  t("knowledge.gr-chars-foot")
}

/// 8 位示例缺席的 chip 文案（`— 未给示例`）。
pub(super) fn example_empty_text() -> String {
  t("knowledge.gr-example-empty")
}

/// 8 位缺口短注（`未给示例`）。
pub(super) fn no_example_text() -> String {
  t("knowledge.gr-note-no-example")
}

/// 第 `index` 级缩放格的格数（`10` / `10` / `24` / `None`）。
pub(super) fn zoom_n(index: usize) -> Option<usize> {
  grid_zoom_n(index)
}

/// 缩放格角标：`×1` / `×10` / `×24` / `×?`（后几级由细分数派生）。
pub(super) fn zoom_factor_text(index: usize) -> String {
  if index == 0 {
    return "×1".to_owned();
  }
  match grid_zoom_n(index) {
    Some(n) => format!("×{n}"),
    None => t("knowledge.gr-zoom-factor-unknown"),
  }
}

/// 缩放格题注：`10 × 10 格` / `1 / 10 × 1 / 10` / `1 / 24 × 1 / 24` / `未给细分`。
pub(super) fn zoom_label_text(index: usize) -> String {
  if index == 0
    && let Some(n) = grid_zoom_n(0)
  {
    let text = n.to_string();
    return tf("knowledge.gr-zoom-label-cells", &[&text, &text]);
  }
  if let Some(n) = grid_zoom_n(index) {
    return format!("1 / {n} × 1 / {n}");
  }
  t("knowledge.gr-zoom-label-none")
}

/// 缩放台读图提示：两个细分数（10 / 24）由 core 派生。
pub(super) fn zoom_note_text() -> String {
  let [small, large] = zoom_factors();
  let small = small.to_string();
  let large = large.to_string();
  tf("knowledge.gr-zoom-note", &[&small, &small, &large, &large])
}

/// 缩放台两个细分数（`10` 与 `24`），测试与读图提示共用。
pub(super) fn zoom_factors() -> [usize; 2] {
  [grid_zoom_n(1).unwrap_or(0), grid_zoom_n(2).unwrap_or(0)]
}

/// 02 面板口径：`4 级 · 3 级有数值 · 1 级未给数值`（计数全部派生）。
pub(super) fn ladder_meta_text() -> String {
  pair(
    &pair(&level_count_text(), &zoom_numeric_text()),
    &zoom_unknown_text(),
  )
}

/// 页头 / 阶梯头共用的层级计数：`4 级`。
pub(super) fn level_count_text() -> String {
  let count = GRID_LEVELS.len();
  tp("knowledge.rst-level-count", count, &[&count.to_string()])
}

/// 页头说明计数：`3 条说明`。
pub(super) fn note_count_text() -> String {
  let count = GRID_NOTES.len();
  tp("knowledge.eqsl-count-notes", count, &[&count.to_string()])
}

/// 有缩放格数的层级数：`3 级有数值`。
pub(super) fn zoom_numeric_text() -> String {
  let count = grid_zoom_numeric_count();
  tp("knowledge.gr-zoom-numeric", count, &[&count.to_string()])
}

/// 未给缩放细分的层级数：`1 级未给数值`。
pub(super) fn zoom_unknown_text() -> String {
  let count = grid_zoom_unknown_count();
  tp("knowledge.gr-zoom-unknown", count, &[&count.to_string()])
}

/// 02 面板脚注：8 位不折算公里。
pub(super) fn ladder_foot_text() -> String {
  t("knowledge.gr-ladder-foot")
}

/// 03 面板口径：`3 条`。
pub(super) fn notes_meta_text() -> String {
  knowledge_parts::item_count_text(GRID_NOTES.len())
}

/// 第 `index` 条读法的键标签（`LON → LAT` / `4 位 / STANDARD` / `CROSS / TOOLS`）。
pub(super) fn note_key_text(index: usize) -> String {
  let kind = GRID_NOTE_META.get(index).map_or("cross", |meta| meta.kind);
  match kind {
    "order" => t("knowledge.gr-note-key-order"),
    "standard" => t("knowledge.gr-note-key-standard"),
    _ => t("knowledge.gr-note-key-cross"),
  }
}

/// 第 `index` 条读法的类型键（`order` / `standard` / `cross`）。
pub(super) fn note_kind(index: usize) -> &'static str {
  GRID_NOTE_META.get(index).map_or("cross", |meta| meta.kind)
}

/// 第 `index` 条读法的色相键。
pub(super) fn note_tone(index: usize) -> &'static str {
  GRID_NOTE_META.get(index).map_or("accent", |meta| meta.tone)
}

/// 读法键图：`经度 20°` / `纬度 10°`。
pub(super) fn glyph_lon_text() -> String {
  t("knowledge.gr-glyph-lon")
}

pub(super) fn glyph_lat_text() -> String {
  t("knowledge.gr-glyph-lat")
}

/// 读法键图里的第一个字母（`O`）与第二个字母（`M`）。
pub(super) fn glyph_first_char() -> String {
  pair_char_text(0, 0)
}

pub(super) fn glyph_second_char() -> String {
  pair_char_text(0, 1)
}

/// 4 位示例码（`OM89`）。
pub(super) fn standard_example() -> &'static str {
  level_example(1)
}

/// 经纬度读法：经度词 / 纬度词与英文小标。
pub(super) fn lon_word_text() -> String {
  t("radio.longitude")
}

pub(super) fn lat_word_text() -> String {
  t("radio.latitude")
}

pub(super) fn lon_tag_text() -> String {
  t("knowledge.gr-readbar-lon-en")
}

pub(super) fn lat_tag_text() -> String {
  t("knowledge.gr-readbar-lat-en")
}

pub(super) fn standard_tag_text() -> String {
  t("knowledge.gr-readbar-std-en")
}

/// 页头范围说明的分段（2 个 `{}` → 3 段，中间插入两个链路链接）。
pub(super) fn scope_parts() -> Vec<String> {
  tf_parts("knowledge.gr-scope")
}

/// 范围说明第二个链接的显示名：`距离 / 方位`。
pub(super) fn tools_link_text() -> String {
  t("knowledge.gr-link-tools")
}
