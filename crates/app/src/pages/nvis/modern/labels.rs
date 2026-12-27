//! 页面文案：计数、面板口径、概念卡读法键、要点旗标与扫读键；编号、缩写与图形不翻译。
//!
//! 计数与数字全部由 `ham_web_core::nvis` 的数组长度与派生函数给出；
//! 原文经 `kt_tracked` 挂知识库词典，界面文案走 `knowledge.nvis-*` 三语词条。

use ham_web_core::nvis::{
  NVIS_CONCEPT_META, NVIS_CONCEPTS, NVIS_FORMS, NVIS_TIP_META, NVIS_TIPS, NvisConceptMeta,
  nvis_bands, nvis_cover_range, nvis_freq_range, nvis_height_range, nvis_record_count,
};

use crate::i18n::{t, tf, tp};

/// 页头计数：`5 概念`（复用 `knowledge.mdm-concept-count`）。
pub(super) fn concept_count_text() -> String {
  let count = NVIS_CONCEPTS.len();
  tp("knowledge.mdm-concept-count", count, &[&count.to_string()])
}

/// 页头计数：`4 要点`（复用 `knowledge.lc-tip-count`）。
pub(super) fn tip_count_text() -> String {
  let count = NVIS_TIPS.len();
  tp("knowledge.lc-tip-count", count, &[&count.to_string()])
}

/// 页头计数：`9 条`（复用 `exam.formula-item-count`）。
pub(super) fn record_count_text() -> String {
  let count = nvis_record_count();
  tp("exam.formula-item-count", count, &[&count.to_string()])
}

fn slot_metas(slot: &str) -> Vec<&'static NvisConceptMeta> {
  NVIS_CONCEPT_META
    .iter()
    .filter(|meta| meta.slot == slot)
    .collect()
}

/// 某分区的概念计数：`2 概念` / `1 概念`。
fn slot_concept_count_text(slot: &str) -> String {
  let count = slot_metas(slot).len();
  tp("knowledge.mdm-concept-count", count, &[&count.to_string()])
}

/// 01 面板口径：`2 概念 · 01–02`。
pub(super) fn path_meta_text() -> String {
  let metas = slot_metas("path");
  let count = slot_concept_count_text("path");
  match (metas.first(), metas.last()) {
    (Some(first), Some(last)) => format!("{count} · {}–{}", first.no, last.no),
    _ => count,
  }
}

/// 02 面板口径：`2 概念 · 03–04`。
pub(super) fn freq_meta_text() -> String {
  let metas = slot_metas("freq");
  let count = slot_concept_count_text("freq");
  match (metas.first(), metas.last()) {
    (Some(first), Some(last)) => format!("{count} · {}–{}", first.no, last.no),
    _ => count,
  }
}

/// 03 面板口径：`1 概念 · 3 种形态`。
pub(super) fn low_meta_text() -> String {
  let forms = NVIS_FORMS.len();
  let forms_text = tp("knowledge.nvis-form-count", forms, &[&forms.to_string()]);
  format!("{} · {forms_text}", slot_concept_count_text("antenna"))
}

/// 04 面板口径：`4 条要点`（复用 `knowledge.cw-tip-count`）。
pub(super) fn notes_meta_text() -> String {
  let count = NVIS_TIP_META.len();
  tp("knowledge.cw-tip-count", count, &[&count.to_string()])
}

/// 页头读数 1：`1.8–7.5`（取自概念原文「通常 1.8–7.5 MHz」）。
pub(super) fn fact_freq_value() -> &'static str {
  nvis_freq_range()
}

/// 页头读数 2：`1/10–1/4`（取自概念原文「架高约 1/10–1/4 波长」）。
pub(super) fn fact_height_value() -> &'static str {
  nvis_height_range()
}

/// 页头读数 3：`昼 40m/60m · 夜 80m/160m`。
pub(super) fn fact_bands_value() -> String {
  let (day, night) = nvis_bands();
  tf(
    "knowledge.nvis-key-bands",
    &[&day.join("/"), &night.join("/")],
  )
}

/// 覆盖范围读数 `0–500`（取自原理原文）。
pub(super) fn disc_cover_value() -> &'static str {
  nvis_cover_range()
}

/// 天顶盘读屏说明（带上从原文截出的覆盖范围）。
pub(super) fn disc_aria_text() -> String {
  tf("knowledge.nvis-disc-aria", &[nvis_cover_range()])
}

/// 天顶盘读图注（带上从原文截出的覆盖范围）。
pub(super) fn disc_note_text() -> String {
  tf("knowledge.nvis-disc-note", &[nvis_cover_range()])
}

/// 垂直路径剖面的读屏说明（带上从原文截出的覆盖范围）。
pub(super) fn path_aria_text() -> String {
  tf("knowledge.nvis-path-aria", &[nvis_cover_range()])
}

/// 路径图例第 3 项：`0–500 km 覆盖`。
pub(super) fn legend_cover_text() -> String {
  tf("knowledge.nvis-legend-cover", &[nvis_cover_range()])
}

/// 读法卡第 `index` 步：`天线向正上方辐射` / `经电离层近乎垂直反射` / `覆盖 0–500km 地波盲区`。
pub(super) fn flow_step_text(index: usize) -> String {
  match index {
    0 => t("knowledge.nvis-flow-1"),
    1 => t("knowledge.nvis-flow-2"),
    2 => tf("knowledge.nvis-flow-3", &[nvis_cover_range()]),
    _ => String::new(),
  }
}

/// 频率读数拆成两段：`1.8` / `7.5`。
pub(super) fn freq_range_parts() -> (&'static str, &'static str) {
  nvis_freq_range()
    .split_once('–')
    .unwrap_or((nvis_freq_range(), ""))
}

/// 架高读数拆成两段：`1/10` / `1/4`。
pub(super) fn height_range_parts() -> (&'static str, &'static str) {
  nvis_height_range()
    .split_once('–')
    .unwrap_or((nvis_height_range(), ""))
}

/// 昼间两条波段名：`40m` / `60m`。
pub(super) fn day_bands() -> [&'static str; 2] {
  nvis_bands().0
}

/// 夜间两条波段名：`80m` / `160m`。
pub(super) fn night_bands() -> [&'static str; 2] {
  nvis_bands().1
}

/// 取舍卡覆盖读数：`0–500`。
pub(super) fn trade_cover_value() -> &'static str {
  nvis_cover_range()
}

/// 一条核心概念的元数据（序号 / 稳定键 / 英文小标 / 色相 / 分区）。
pub(super) fn concept_meta(index: usize) -> &'static NvisConceptMeta {
  NVIS_CONCEPT_META
    .get(index)
    .unwrap_or(&NVIS_CONCEPT_META[0])
}

/// 一条核心概念的术语（原文，经 `kt_tracked` 挂词典）。
pub(super) fn concept_term(index: usize) -> &'static str {
  NVIS_CONCEPTS.get(index).map_or("", |&(term, _)| term)
}

/// 一条核心概念的说明（原文，经 `kt_tracked` 挂词典）。
pub(super) fn concept_desc(index: usize) -> &'static str {
  NVIS_CONCEPTS.get(index).map_or("", |&(_, desc)| desc)
}

fn band_digits(bands: &[&'static str; 2]) -> String {
  bands
    .iter()
    .map(|band| band.trim_end_matches('m'))
    .collect::<Vec<_>>()
    .join("/")
}

/// 概念卡的读法键：数字由 core 派生，只摘原文里的词与数字。
pub(super) fn concept_key_text(index: usize) -> String {
  let Some(meta) = NVIS_CONCEPT_META.get(index) else {
    return String::new();
  };
  match meta.key {
    "nvis" => tf(
      "knowledge.nvis-key-nvis",
      &[&format!("{} km", nvis_cover_range())],
    ),
    "principle" => t("knowledge.nvis-key-principle"),
    "freq" => tf("knowledge.nvis-key-freq", &[nvis_freq_range()]),
    "bands" => {
      let (day, night) = nvis_bands();
      tf(
        "knowledge.nvis-key-bands",
        &[&band_digits(&day), &band_digits(&night)],
      )
    }
    "antenna" => tf("knowledge.nvis-key-antenna", &[nvis_height_range()]),
    _ => String::new(),
  }
}

/// 要点旗标的词条键（`应急` / `取舍` / `增强` / `选段`）。未登记的要点返回 `None`。
pub(super) fn tip_tag_key(key: &str) -> Option<&'static str> {
  match key {
    "emergency" => Some("knowledge.mdm-tag-emergency"),
    "tradeoff" => Some("knowledge.lora-tradeoff"),
    "reflector" => Some("knowledge.nvis-tag-enhance"),
    "band-select" => Some("knowledge.nvis-tag-select"),
    _ => None,
  }
}

/// 要点旗标文案：已登记的要点走三语词条，否则为空串。
pub(super) fn tip_tag_text(key: &str) -> String {
  tip_tag_key(key).map(t).unwrap_or_default()
}

/// 要点扫读键的词条键。未登记的要点返回 `None`。
pub(super) fn tip_key_i18n(key: &str) -> Option<&'static str> {
  match key {
    "emergency" => Some("knowledge.nvis-tipkey-emergency"),
    "tradeoff" => Some("knowledge.nvis-tipkey-tradeoff"),
    "reflector" => Some("knowledge.nvis-tipkey-reflector"),
    "band-select" => Some("knowledge.nvis-tipkey-band"),
    _ => None,
  }
}

/// 要点扫读键文案：已登记的要点走三语词条，否则为空串。
pub(super) fn tip_key_text(key: &str) -> String {
  tip_key_i18n(key).map(t).unwrap_or_default()
}

/// 一种低架形态的稳定键；越界返回空串。
pub(super) fn form_at(index: usize) -> &'static str {
  NVIS_FORMS.get(index).copied().unwrap_or("")
}

/// 形态名的词条键（`偶极` / `倒 V` / `环形`）。未登记的形态返回 `None`。
pub(super) fn form_label_key(form: &str) -> Option<&'static str> {
  match form {
    "dipole" => Some("knowledge.nvis-form-dipole"),
    "vee" => Some("tools.nec-inverted-v"),
    "loop" => Some("knowledge.nvis-form-loop"),
    _ => None,
  }
}

/// 形态名文案：已登记的形态走三语词条，否则为空串。
pub(super) fn form_label_text(form: &str) -> String {
  form_label_key(form).map(t).unwrap_or_default()
}
