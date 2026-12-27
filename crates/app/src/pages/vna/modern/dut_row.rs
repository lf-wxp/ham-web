//! 04 对象册的一行：编号 / 对象字形 / 对象名 + 英文微标签 + 「主要看」通道 chip + 意义原文。
//!
//! 对象名与意义经 `kt_tracked` 走知识库词典；「主要看」整串翻译后按 ` / ` 拆成 chip，
//! chip 的分区（`data-kind`）按 core 原文 token 分类，颜色只分区、不改写文字。

use ham_web_core::text::format_ordinal;
use ham_web_core::vna::{VNA_USE_META, VNA_USES, vna_look_chips, vna_look_kind};
use leptos::prelude::*;

use super::dut_glyph::VnaDutGlyph;
use crate::data::kt_tracked;

#[component]
pub(super) fn VnaDutRow(index: usize) -> impl IntoView {
  let Some(&(name, look, why)) = VNA_USES.get(index) else {
    return ().into_any();
  };
  let Some(meta) = VNA_USE_META.get(index) else {
    return ().into_any();
  };
  let no = format_ordinal(index);
  let tone = meta.tone;
  let glyph = meta.key;
  let en = meta.en;
  let kinds: Vec<&'static str> = vna_look_chips(look)
    .iter()
    .map(|chip| vna_look_kind(chip).as_str())
    .collect();
  let chips = move || {
    let text = kt_tracked(look);
    let chips = vna_look_chips(&text);
    chips
      .iter()
      .enumerate()
      .map(|(chip_index, chip)| {
        let kind = kinds.get(chip_index).copied().unwrap_or("other");
        view! {
          <span class="md-vna-ch" data-kind=kind>
            {(*chip).to_owned()}
          </span>
        }
      })
      .collect_view()
  };

  view! {
    <li class="md-vna-dut" data-tone=tone>
      <div class="md-vna-dut-id">
        <span class="md-vna-dut-no md-mono" aria-hidden="true">
          {no}
        </span>
        <span class="md-vna-dut-glyph">
          <VnaDutGlyph kind=glyph />
        </span>
        <h3 class="md-vna-dut-name">
          <span>{move || kt_tracked(name)}</span>
          <i class="md-mono">{en}</i>
        </h3>
      </div>
      <div class="md-vna-dut-look">{chips}</div>
      <p class="md-vna-dut-why">{move || kt_tracked(why)}</p>
    </li>
  }
  .into_any()
}
