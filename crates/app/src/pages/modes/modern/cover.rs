//! 页头右侧「类型分族」：拆分条 + 图例 + 7 类计数 + 数值带宽范围。
//!
//! 只做总览、不复制模式行正文；分族按类型原文是否含「数字语音」派生，
//! 范围取全部可解析数值带宽的最小 / 最大读数（解析不出时整块不渲染）。拆分条与色点只是呈现派生
//! （`aria-hidden`），文字与原文读数才是语义来源；整块没有筛选或跳转入口。

use ham_web_core::modes::{
  DIGITAL_MODES, ModeFamily, bandwidth_range, family_rows, format_hz, kind_counts,
};
use leptos::prelude::*;

use super::{cover_meta_text, family_id};
use crate::data::kt_tracked;
use crate::i18n::{t, tf};

#[component]
pub(super) fn FamilyCover() -> impl IntoView {
  let total = DIGITAL_MODES.len();
  let voice_count = family_rows(ModeFamily::Voice).len();
  let data_count = family_rows(ModeFamily::Data).len();

  let split = ModeFamily::ALL
    .into_iter()
    .map(|family| {
      let count = family_rows(family).len();
      let width = if total == 0 {
        0.0
      } else {
        count as f64 / total as f64 * 100.0
      };
      view! {
        <i
          data-family=family_id(family)
          style=format!("width:{width:.2}%")
        ></i>
      }
    })
    .collect_view();

  let kinds = kind_counts();
  let kind_rows = kinds
    .iter()
    .map(|entry| {
      let kind = entry.kind;
      let count = entry.count;
      let family = family_id(entry.family);
      view! {
        <div class="md-dm-kind-row" data-family=family>
          <i aria-hidden="true"></i>
          <span>{move || kt_tracked(kind)}</span>
          <span class="md-mono">{count}</span>
        </div>
      }
    })
    .collect_view();

  // 带宽原文全都解析不出数值时整块不渲染，避免留下空读数与「最窄  · 最宽 」。
  let range_block = bandwidth_range().map(|range| {
    let range_value = format!("{} — {}", format_hz(range.min_hz), format_hz(range.max_hz));
    let narrow = range.narrowest.join(" / ");
    let widest = range.widest.join(" / ");
    view! {
      <div class="md-dm-range">
        <div class="md-dm-range-head">
          <span>{move || t("knowledge.dm-range-panel")}</span>
          <span class="md-mono">{move || t("knowledge.dm-range-source")}</span>
        </div>
        <div class="md-dm-range-value md-mono">{range_value}</div>
        <div class="md-dm-range-note">
          {move || tf("knowledge.dm-range-extremes", &[narrow.as_str(), widest.as_str()])}
        </div>
      </div>
    }
  });

  view! {
    <div class="md-dm-cover">
      <div class="md-dm-cover-head">
        <span>{move || t("knowledge.dm-kinds-panel")}</span>
        <span class="md-mono">{move || cover_meta_text()}</span>
      </div>
      <div class="md-dm-split" aria-hidden="true">
        {split}
      </div>
      <div class="md-dm-cover-legend">
        <span data-family="voice">
          <i aria-hidden="true"></i>
          {move || tf("knowledge.dm-legend-voice", &[&voice_count.to_string()])}
        </span>
        <span data-family="data">
          <i aria-hidden="true"></i>
          {move || tf("knowledge.dm-legend-data", &[&data_count.to_string()])}
        </span>
      </div>
      <div class="md-dm-kinds">{kind_rows}</div>
      {range_block}
    </div>
  }
}
