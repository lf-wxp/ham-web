//! 02 电缆册的一行：编号 / 型号 / 阻抗 chip / 结构 / 柔性摘词 + 结构说明 + 选型建议，
//! 右侧是 0–10 mm 外径条（50 Ω 同轴 5 条）或两行结构读数（75 Ω 视频 / 平衡馈线）。
//!
//! 型号、结构与选型建议经 `kt_tracked` 走知识库词典；外径只复述 core 从结构句摘出的
//! 数值，75 Ω 与平衡线不补数。

use ham_web_core::connectors::{CABLES, CableGroup, cable_bench_row, cable_od_pct};
use leptos::prelude::*;

use super::cable_group_meta;
use super::cable_position_no;
use super::labels::{cable_flex_key, cable_tag_key, od_text};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn CnCableRow(index: usize) -> impl IntoView {
  let Some(&(name, structure, advice)) = CABLES.get(index) else {
    return ().into_any();
  };
  let Some(row) = cable_bench_row(index) else {
    return ().into_any();
  };
  let tone = cable_group_meta(row.group).tone;
  let no = cable_position_no(index);
  let group = row.group;
  let z = row.z;
  let tag = row.tag;
  let flex = row.flex;
  let od = row.od_mm;
  let read = match od {
    Some(od) => view! {
      <div class="md-cn-cable-read">
        <div class="md-cn-read-top">
          <span>{move || t("knowledge.cn-read-od")}</span>
          <b class="md-mono">{move || od_text(od)}</b>
        </div>
        <div class="md-cn-rail" aria-hidden="true">
          <i style:width=format!("{}%", cable_od_pct(od))></i>
        </div>
        <div class="md-cn-rail-scale md-mono" aria-hidden="true">
          <span>"0"</span>
          <span>"10 mm"</span>
        </div>
      </div>
    }
    .into_any(),
    None => {
      let (second_label, second_value) = if group == CableGroup::Balanced {
        (
          "knowledge.cn-word-dielectric",
          "knowledge.cn-cable-air-dielectric",
        )
      } else {
        ("knowledge.cn-word-shield", "knowledge.cn-cable-rg6-shield")
      };
      view! {
        <div class="md-cn-cable-read">
          <div class="md-cn-cable-rows">
            <span>
              <i>{move || t("knowledge.cn-word-impedance")}</i>
              <b class="md-mono">{z}</b>
            </span>
            <span>
              <i>{move || t(second_label)}</i>
              <b class="md-mono">{move || t(second_value)}</b>
            </span>
          </div>
        </div>
      }
      .into_any()
    }
  };

  view! {
    <li class="md-cn-cable" data-tone=tone>
      <div class="md-cn-cable-main">
        <div class="md-cn-cable-top">
          <span class="md-cn-cable-no md-mono">{no}</span>
          <b class="md-cn-cable-name md-mono">{move || kt_tracked(name)}</b>
          <span class="md-cn-cable-z md-mono">{z}</span>
          <span class="md-cn-cable-tag">{move || t(cable_tag_key(tag))}</span>
          {(!flex.is_empty())
            .then(|| view! { <span class="md-cn-cable-flex">{move || t(cable_flex_key(flex))}</span> })}
        </div>
        <p class="md-cn-cable-structure">{move || kt_tracked(structure)}</p>
        <p class="md-cn-cable-advice">
          <span class="md-mono">{move || t("knowledge.cn-advice-tag")}</span>
          {move || kt_tracked(advice)}
        </p>
      </div>
      {read}
    </li>
  }
  .into_any()
}
