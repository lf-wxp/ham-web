//! 一张电源类型卡：符号 + 编号 + 名称 + 段数提示 → 级联链（按原文 `+` / `/` 拆段）→
//! 特点整句（只在「但 / 注意」处分色，整句连续）。
//!
//! 名称、原理与特点经 `kt_tracked` 走知识库词典；拆段与分色都在本地化后的整句上做，
//! 拼接后与整句逐字相同（拆段 / 分色规则在 `ham_web_core::power_supply`）。

use ham_web_core::power_supply::{
  SUPPLY_TYPE_META, SUPPLY_TYPES, supply_feature_parts, supply_stage_join, supply_stage_parts,
};
use leptos::prelude::*;

use super::glyph::PwsGlyph;
use super::labels::stage_hint_text;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn PwsTypeCard(index: usize) -> impl IntoView {
  let (name, principle, feature) = SUPPLY_TYPES[index];
  let meta = SUPPLY_TYPE_META[index];
  let no = meta.no;
  let tone = meta.tone;
  let glyph = meta.glyph;

  view! {
    <article class="md-pws-type" data-tone=tone>
      <div class="md-pws-type-head">
        <span class="md-pws-type-glyph"><PwsGlyph kind=glyph /></span>
        <span class="md-pws-type-no md-mono">{no}</span>
        <b class="md-pws-type-name">{move || kt_tracked(name)}</b>
        <span class="md-pws-type-hint md-mono">
          {move || stage_hint_text(&kt_tracked(principle))}
        </span>
      </div>
      <div class="md-pws-chain">
        <span class="md-pws-chain-label md-mono">{move || t("common.principle")}</span>
        <div class="md-pws-chain-track">
          {move || {
            let text = kt_tracked(principle);
            let join = supply_stage_join(&text);
            let parts: Vec<AnyView> = supply_stage_parts(&text)
              .into_iter()
              .enumerate()
              .map(|(part_index, part)| {
                let stage = part.to_owned();
                let sep = (part_index > 0)
                  .then(|| view! { <i class="md-pws-chain-sep" aria-hidden="true">{join}</i> });
                view! {
                  {sep}
                  <span class="md-pws-stage">{stage}</span>
                }
                .into_any()
              })
              .collect();
            parts
          }}
        </div>
      </div>
      <p class="md-pws-feature">
        {move || {
          let text = kt_tracked(feature);
          let (gain, cost) = supply_feature_parts(&text);
          let gain = gain.to_owned();
          let cost = cost.to_owned();
          view! {
            <span data-kind="gain">{gain}</span>
            {(!cost.is_empty()).then(|| view! { <span data-kind="cost">{cost}</span> })}
          }
        }}
      </p>
    </article>
  }
}
