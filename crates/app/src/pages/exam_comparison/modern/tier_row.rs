//! 矩阵里的一行：序位栏（编号 / 第 N 级 / 说明）+ 三套体系各一格。
//! 三格按 `SYSTEMS` 顺序横排；缺少对应级别属于数据漂移，直接暴露而不静默渲染空格。

use leptos::prelude::*;

use super::cell::MatrixCell;
use super::{SYSTEM_META, SYSTEMS, TierDef, tier_label};
use crate::i18n::t;

#[component]
pub(super) fn TierRow(tier: &'static TierDef, tier_index: usize) -> impl IntoView {
  let data_tier = (tier_index + 1).to_string();
  view! {
    <div class="md-ec-grid-row" role="row" data-tier=data_tier>
      <div class="md-ec-tier" role="rowheader">
        <span class="md-ec-tier-no md-mono">{tier.no}</span>
        <span class="md-ec-tier-label">{move || tier_label(tier_index + 1)}</span>
        <span class="md-ec-tier-hint">{move || t(tier.hint_key)}</span>
      </div>
      {SYSTEMS
        .iter()
        .zip(SYSTEM_META.iter())
        .map(|(system, meta)| {
          let level = system
            .levels
            .get(tier_index)
            .copied()
            .expect("[exam-comparison] 每套体系必须与序位一一对应（见 modern/mod.rs 的单测）");
          view! {
            <div role="cell">
              <MatrixCell level=level code=meta.code tier=tier_index />
            </div>
          }
        })
        .collect_view()}
    </div>
  }
}
