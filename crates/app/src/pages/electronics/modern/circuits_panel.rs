//! 03 电路册：四条泳道（连接 / 选频 / 整流与滤波 / 放大与振荡）共 8 张电路卡。
//!
//! 组内保持 `CIRCUITS` 源顺序；泳道名与提示只说明读法，不新增电路。卡片编号按源顺序
//! 01–08；名称与说明经 `kt_tracked` 走知识库词典。

use ham_web_core::electronics::{CIRCUITS, ELECTRONIC_LANES, electronics_circuit_indices};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::labels::{circuit_tone, circuits_meta_text, lane_hint_key, lane_name_key};
use crate::data::kt_tracked;
use crate::i18n::{t, tp};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ElCircuitsPanel() -> impl IntoView {
  let lanes = ELECTRONIC_LANES
    .iter()
    .map(|lane| {
      let key = lane.key;
      let tone = lane.tone;
      let no = lane.no;
      let en = lane.en;
      let name_key = lane_name_key(key);
      let hint_key = lane_hint_key(key);
      let indices = electronics_circuit_indices(key);
      let count = indices.len();
      view! {
        <section class="md-el-lane" data-tone=tone data-size=count.to_string()>
          <div class="md-el-lane-head">
            <span class="md-el-lane-no md-mono">{no}</span>
            <b class="md-el-lane-name">{move || t(name_key)}</b>
            <span class="md-el-lane-en md-mono">{en}</span>
            <span class="md-el-lane-count md-mono">
              {move || tp("knowledge.el-lane-count", count, &[&count.to_string()])}
            </span>
          </div>
          <div class="md-el-lane-hint">{move || t(hint_key)}</div>
          <ol class="md-el-lane-cards">
            {indices
              .into_iter()
              .map(|index| {
                let (name, desc) = CIRCUITS[index];
                let tone = circuit_tone(index);
                let circuit_no = format_ordinal(index);
                view! {
                  <li class="md-el-circuit" data-tone=tone>
                    <div class="md-el-circuit-top">
                      <span class="md-el-circuit-no md-mono">{circuit_no}</span>
                      <b class="md-el-circuit-name">{move || kt_tracked(name)}</b>
                    </div>
                    <p>{move || kt_tracked(desc)}</p>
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
      class="md-el-circuits-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-el-circuits-title"
      aria_labelledby="md-el-circuits-title"
      id="md-el-circuits"
      title=TextValue::i18n("knowledge.el-circuits-title")
      meta=TextValue::from(Signal::derive(circuits_meta_text))
    >
      <div class="md-el-lanes">{lanes}</div>
    </ModernPanel>
  }
}
