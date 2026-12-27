//! 01 接头册的一行：编号 / 型号 / 耦合词 / 规格 / 特点，右侧是频率上限条或虚线空轨道。
//!
//! 型号、规格与特点经 `kt_tracked` 走知识库词典；频率上限摘词与耦合词走界面词条。
//! RCA 不画上限条（虚线空轨道 + 「不画上限条」）；编号是本页展示顺序（01–09），
//! 由 core 按「50 Ω → 75 Ω → 非射频、组内上限升序」排定。

use ham_web_core::connectors::{
  CONNECTORS, connector_bench_row, connector_limit_pct, connector_position_no,
};
use leptos::prelude::*;

use super::conn_group_meta;
use super::labels::{couple_key, limit_key};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn CnConnRow(index: usize) -> impl IntoView {
  let Some(&(name, spec, text)) = CONNECTORS.get(index) else {
    return ().into_any();
  };
  let Some(row) = connector_bench_row(index) else {
    return ().into_any();
  };
  let Some(no) = connector_position_no(index) else {
    return ().into_any();
  };
  let tone = conn_group_meta(row.group).tone;
  let couple = row.couple;
  let limit = row.limit;
  let read = match row.ghz {
    Some(ghz) => view! {
      <div class="md-cn-conn-read">
        <div class="md-cn-read-top">
          <span>{move || t("knowledge.cn-colhead-limit")}</span>
          <b class="md-mono">{move || t(limit_key(limit))}</b>
        </div>
        <div class="md-cn-rail" aria-hidden="true">
          <i style:width=format!("{}%", connector_limit_pct(ghz))></i>
        </div>
        <div class="md-cn-rail-scale md-mono" aria-hidden="true">
          <span>"0.3"</span>
          <span>"18 GHz"</span>
        </div>
      </div>
    }
    .into_any(),
    None => view! {
      <div class="md-cn-conn-read">
        <div class="md-cn-read-top">
          <span>{move || t("knowledge.cn-colhead-limit")}</span>
          <b class="md-mono">{move || t(limit_key(limit))}</b>
        </div>
        <div class="md-cn-rail md-cn-rail--off" aria-hidden="true"></div>
        <div class="md-cn-rail-scale md-mono" aria-hidden="true">
          <span>{move || t("knowledge.cn-hint-nonrf")}</span>
          <span>"—"</span>
        </div>
      </div>
    }
    .into_any(),
  };

  view! {
    <li class="md-cn-conn" data-tone=tone>
      <div class="md-cn-conn-main">
        <div class="md-cn-conn-top">
          <span class="md-cn-conn-no md-mono">{no}</span>
          <b class="md-cn-conn-name md-mono">{move || kt_tracked(name)}</b>
          <span class="md-cn-conn-couple">{move || t(couple_key(couple))}</span>
        </div>
        <div class="md-cn-conn-spec md-mono">{move || kt_tracked(spec)}</div>
        <p>{move || kt_tracked(text)}</p>
      </div>
      {read}
    </li>
  }
  .into_any()
}
