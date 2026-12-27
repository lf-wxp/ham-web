//! 01 元件册：三组 10 张元件卡（符号 / 名称 / 单位 / 作用）。
//!
//! 分组按原文用途归成无源 3 / 半导体 4 / 磁、时钟与保护 3，组内保持 `COMPONENTS`
//! 源顺序；每张卡给一枚通用符号（不标型号与数值）。名称、单位与作用经 `kt_tracked`
//! 走知识库词典；组名与提示映射到界面词条。

use ham_web_core::electronics::{
  COMPONENTS, ELECTRONIC_PART_GROUPS, ELECTRONIC_PART_META, electronics_part_group_indices,
};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::labels::{group_hint_key, group_name_key, parts_meta_text};
use super::part_symbol::PartSymbol;
use crate::data::kt_tracked;
use crate::i18n::{t, tp};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ElPartsPanel() -> impl IntoView {
  let groups = ELECTRONIC_PART_GROUPS
    .iter()
    .map(|group| {
      let key = group.key;
      let tone = group.tone;
      let en = group.en;
      let name_key = group_name_key(key);
      let hint_key = group_hint_key(key);
      let indices = electronics_part_group_indices(key);
      let count = indices.len();
      view! {
        <section class="md-el-group" data-tone=tone data-size=count.to_string()>
          <div class="md-el-group-head">
            <span class="md-el-group-name">{move || t(name_key)}</span>
            <span class="md-el-group-en md-mono">{en}</span>
            <span class="md-el-group-count md-mono">
              {move || tp("knowledge.el-group-count", count, &[&count.to_string()])}
            </span>
          </div>
          <div class="md-el-group-hint">{move || t(hint_key)}</div>
          <ol class="md-el-parts">
            {indices
              .into_iter()
              .map(|index| {
                let (name, unit, desc) = COMPONENTS[index];
                let symbol = ELECTRONIC_PART_META[index].symbol;
                let no = format_ordinal(index);
                view! {
                  <li class="md-el-part" data-tone=tone>
                    <div class="md-el-part-top">
                      <span class="md-el-part-no md-mono">{no}</span>
                      <b class="md-el-part-name">{move || kt_tracked(name)}</b>
                    </div>
                    <div class="md-el-part-sym">
                      <PartSymbol symbol=symbol />
                    </div>
                    <div class="md-el-part-unit md-mono">{move || kt_tracked(unit)}</div>
                    <p class="md-el-part-desc">{move || kt_tracked(desc)}</p>
                  </li>
                }
              })
              .collect_view()}
          </ol>
        </section>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-el-parts-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-el-parts-title"
      aria_labelledby="md-el-parts-title"
      id="md-el-parts"
      title=TextValue::i18n("knowledge.el-parts-title")
      meta=TextValue::from(Signal::derive(parts_meta_text))
    >
      <div class="md-el-groups">{groups}</div>
    </ModernPanel>
  }
}
