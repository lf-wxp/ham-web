//! 页头右侧「用途分流」：分路条 + 用途 / 底座三行 + 开源 / 闭源总览。
//!
//! 只做总览、不复制模式卡正文；分路条与色点只是呈现派生（`aria-hidden`），
//! 行内文字是唯一语义来源。整块没有筛选、切换或跳转入口。

use ham_web_core::modern_digital_modes::{
  LANE_ORDER, LicenseKind, MODERN_DIGITAL_TABLE, foundation_short, foundations, lane_rows,
  license_profile,
};
use leptos::prelude::*;

use super::{lane_def, mode_count_text};
use crate::data::kt_tracked;
use crate::i18n::{t, tf};

#[component]
pub(super) fn RoutesPanel() -> impl IntoView {
  let total = MODERN_DIGITAL_TABLE.len();
  let share = |group| {
    let count = lane_rows(group).count();
    if total == 0 {
      0.0
    } else {
      count as f64 / total as f64 * 100.0
    }
  };
  let split = LANE_ORDER
    .into_iter()
    .map(|group| {
      let lane = lane_def(group);
      let width = format!("width:{:.2}%", share(group));
      view! { <i data-lane=lane.id style=width></i> }
    })
    .collect_view();

  let lane_rows_view = LANE_ORDER
    .into_iter()
    .map(|group| {
      let lane = lane_def(group);
      let id = lane.id;
      let title_key = lane.title_key;
      let names: Vec<_> = lane_rows(group)
        .map(|index| MODERN_DIGITAL_TABLE[index].0)
        .collect();
      let count = names.len();
      view! {
        <div class="md-mdm-route-row" data-lane=id>
          <i class="md-mdm-route-dot" aria-hidden="true"></i>
          <span class="md-mdm-route-name">{move || t(title_key)}</span>
          <span class="md-mdm-route-count md-mono">{count}</span>
          <span class="md-mdm-route-list md-mono">
            {move || {
              names
                .iter()
                .map(|name| kt_tracked(name))
                .collect::<Vec<_>>()
                .join(" · ")
            }}
          </span>
        </div>
      }
    })
    .collect_view();

  let open_text = move || {
    let count = MODERN_DIGITAL_TABLE
      .iter()
      .filter(|row| license_profile(row.2).kind == LicenseKind::Open)
      .count()
      .to_string();
    tf("knowledge.mdm-open-count", &[&count])
  };
  let closed_text = move || {
    let count = MODERN_DIGITAL_TABLE
      .iter()
      .filter(|row| license_profile(row.2).kind == LicenseKind::ClosedFree)
      .count()
      .to_string();
    tf("knowledge.mdm-closed-count", &[&count])
  };
  let closed_note = move || {
    MODERN_DIGITAL_TABLE
      .iter()
      .find_map(|row| {
        let profile = license_profile(row.2);
        let platform = profile.platform?;
        let name = kt_tracked(row.0);
        Some(tf("knowledge.mdm-closed-note", &[&name, platform]))
      })
      .unwrap_or_default()
  };
  let base_count = foundations().len();

  view! {
    <div class="md-mdm-routes">
      <div class="md-mdm-routes-head">
        <span>{move || t("knowledge.mdm-routes-panel")}</span>
        <span class="md-mono">{move || mode_count_text(total)}</span>
      </div>
      <div class="md-mdm-split" aria-hidden="true">
        {split}
      </div>
      {lane_rows_view}
      <div class="md-mdm-route-row" data-lane="base">
        <i class="md-mdm-route-dot" aria-hidden="true"></i>
        <span class="md-mdm-route-name">{move || t("knowledge.mdm-route-base")}</span>
        <span class="md-mdm-route-count md-mono">{base_count}</span>
        <span class="md-mdm-route-list md-mono">
          {move || {
            foundations()
              .iter()
              .map(|foundation| foundation_short(&kt_tracked(foundation.name)).to_owned())
              .collect::<Vec<_>>()
              .join(" · ")
          }}
        </span>
      </div>
      <div class="md-mdm-license-line">
        <span class="md-mdm-license-dot" data-tone="green" aria-hidden="true"></span>
        <span>{open_text}</span>
        <span class="md-mdm-license-dot" data-tone="gold" aria-hidden="true"></span>
        <span>{closed_text}</span>
        <span class="md-mdm-license-note">{closed_note}</span>
      </div>
    </div>
  }
}
