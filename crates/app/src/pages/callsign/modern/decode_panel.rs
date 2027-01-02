//! 02 解码台 / DECODE CONSOLE：查询条 + 本地 12 项解析（身份 05 / 结构 04 / 关系 03）
//! + 在线补全 5 字段。
//!
//! 12 项全部由 `parse_callsign` / `dxcc::lookup` / `CONTINENTS` / `wanted_prefix` /
//! `callsign_insight::insight` 实时计算，缺输入 / 未识别 / 缺网格各给固定态；在线资料只
//! 显示公开字段，按非空过滤。查询输入与在线状态由本组件持有，`?call=` 首次打开自动查一次。

use ham_web_core::award_progress::CONTINENTS;
use ham_web_core::callsign::{LOOKUP_GROUPS, parse_callsign};
use ham_web_core::callsign_insight::insight;
use ham_web_core::dxcc::lookup;
use ham_web_core::most_wanted::wanted_prefix;
use leptos::prelude::*;

use super::super::online_lookup::use_online_lookup;
use super::kv_row::KvRow;
use super::labels::{decode_meta_text, field_label, group_title};
use super::online_block::OnlineBlock;
use super::query_bar::QueryBar;
use crate::data::{core_text_tracked, kt_tracked};
use crate::i18n::{t, tf};
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::pages::log::use_log_store;
use crate::ui::TextValue;

/// 12 项解析里的一行（标签、值、是否等宽）。
struct RowData {
  label: String,
  value: String,
  mono: bool,
}

/// 三组里的一组：组键、色相、标题与行。
struct GroupData {
  tone: &'static str,
  title: String,
  rows: Vec<RowData>,
}

#[component]
pub(super) fn DecodePanel(input: RwSignal<String>, home_grid: RwSignal<String>) -> impl IntoView {
  // 自己的日志：查询结果里要回答「我打过吗、在哪个方向、多远」。
  let store = use_log_store();
  // 在线补全按「发起查询的呼号」记账：输入换成别的呼号后旧结果 / 失败句不再显示，
  // 晚到的响应也不会覆盖当前查询（详见 `online_lookup.rs`）。
  let online_lookup = use_online_lookup(input, home_grid);
  let current_call = Signal::derive(move || input.get().trim().to_ascii_uppercase());
  let loading_now = Signal::derive(move || {
    online_lookup.matches(&current_call.get()) && online_lookup.loading.get()
  });
  let online_now = Signal::derive(move || {
    let call = current_call.get();
    if online_lookup.matches(&call) {
      online_lookup.online.get()
    } else {
      None
    }
  });
  let failed_now = Signal::derive(move || {
    online_lookup.matches(&current_call.get()) && online_lookup.failed.get()
  });

  let build_groups = move || -> Vec<GroupData> {
    let call = input.get().trim().to_ascii_uppercase();
    if call.is_empty() {
      return Vec::new();
    }
    let parts = parse_callsign(&call);
    let entity = lookup(&call);
    let dash = "—".to_owned();

    let found = store
      .logbook
      .with(|lb| insight(&call, &home_grid.get(), &lb.entries));
    let history = if found.worked == 0 {
      t("radio.never-worked")
    } else {
      match &found.last {
        Some(last) => tf(
          "radio.worked-times-last",
          &[
            &found.worked.to_string(),
            &format!("{} {} {}", last.date, last.time, last.band),
          ],
        ),
        None => tf("radio.worked-times", &[&found.worked.to_string()]),
      }
    };
    // 没有本台网格时只答「打过几次」，方位与距离如实留空。
    let (bearing, distance) = match (found.azimuth_deg, found.distance_km) {
      (Some(azimuth), Some(km)) => (format!("{azimuth:.0}°"), format!("{km:.0} km")),
      _ => (t("radio.fill-home-grid"), dash.clone()),
    };
    let values: Vec<(&'static str, String, bool)> = vec![
      (
        "country",
        parts
          .entity
          .map(core_text_tracked)
          .unwrap_or_else(|| t("radio.unrecognised")),
        false,
      ),
      (
        "dxcc",
        entity.map_or_else(
          || t("radio.unrecognised"),
          |e| format!("#{} {}", e.dxcc, e.name_en),
        ),
        true,
      ),
      (
        "continent",
        entity
          .and_then(|e| CONTINENTS.iter().find(|(c, _)| *c == e.continent))
          .map_or_else(|| dash.clone(), |(_, name)| t(name)),
        false,
      ),
      (
        "zones",
        entity.map_or_else(|| dash.clone(), |e| format!("CQ {} / ITU {}", e.cq, e.itu)),
        true,
      ),
      (
        "rarity",
        wanted_prefix(&call).map_or_else(
          || t("radio.regular-entity"),
          |p| tf("radio.most-wanted-entity", &[p]),
        ),
        false,
      ),
      (
        "station",
        parts
          .station_type
          .map(kt_tracked)
          .unwrap_or_else(|| t("radio.non-chinese-callsign")),
        false,
      ),
      (
        "area",
        match (parts.area, parts.area_regions) {
          (Some(area), Some(regions)) => {
            tf("common.zone-with-regions", &[area, &kt_tracked(regions)])
          }
          _ => dash.clone(),
        },
        false,
      ),
      (
        "suffix",
        if parts.suffix.is_empty() {
          dash.clone()
        } else {
          parts.suffix.clone()
        },
        true,
      ),
      (
        "slash",
        parts.slash.map(kt_tracked).unwrap_or_else(|| dash.clone()),
        false,
      ),
      ("log", history, false),
      ("bearing", bearing, true),
      ("distance", distance, true),
    ];

    LOOKUP_GROUPS
      .iter()
      .map(|group| {
        let rows = group
          .fields
          .iter()
          .map(|&id| {
            let (_, value, mono) = values
              .iter()
              .find(|(key, _, _)| *key == id)
              .cloned()
              .unwrap_or(("", dash.clone(), false));
            RowData {
              label: field_label(id),
              value,
              mono,
            }
          })
          .collect();
        GroupData {
          tone: group.tone,
          title: group_title(group.id),
          rows,
        }
      })
      .collect()
  };

  view! {
    <ModernPanel
      class="md-cls-decode"
      title_tag=PanelTitleTag::H2
      title_id="cls-decode-title"
      aria_labelledby="cls-decode-title"
      id="cls-decode"
      title=TextValue::i18n("knowledge.cls-decode-title")
      meta=TextValue::from(Signal::derive(decode_meta_text))
    >
      <QueryBar
        input=input
        loading=loading_now
        on_online=Callback::new(move |_| online_lookup.query(input, home_grid))
      />
      {move || {
        let call = input.get().trim().to_ascii_uppercase();
        if call.is_empty() {
          return view! {
            <p class="md-cls-empty">{move || t("radio.enter-a-callsign-to-begin")}</p>
          }
            .into_any();
        }
        let groups = build_groups();
        let pair = groups
          .iter()
          .take(2)
          .map(|group| {
            let tone = group.tone;
            let title = group.title.clone();
            let count = format!("{:02}", group.rows.len());
            let rows = group
              .rows
              .iter()
              .map(|row| {
                view! {
                  <KvRow
                    label=TextValue::from(row.label.clone())
                    value=row.value.clone()
                    mono=row.mono
                    class="md-cls-kv-row"
                  />
                }
              })
              .collect_view();
            view! {
              <div class="md-cls-decode-col" data-tone=tone>
                <div class="md-cls-decode-head">
                  <span class="md-label">{title}</span>
                  <b class="md-mono">{count}</b>
                </div>
                {rows}
              </div>
            }
          })
          .collect_view();
        let relation = groups.get(2).map(|group| {
          let tone = group.tone;
          let title = group.title.clone();
          let count = format!("{:02}", group.rows.len());
          let rows = group
            .rows
            .iter()
            .map(|row| {
              view! {
                <KvRow
                  label=TextValue::from(row.label.clone())
                  value=row.value.clone()
                  mono=row.mono
                  class="md-cls-kv-cell"
                />
              }
            })
            .collect_view();
          view! {
            <div class="md-cls-relation" data-tone=tone>
              <div class="md-cls-decode-head">
                <span class="md-label">{title}</span>
                <b class="md-mono">{count}</b>
              </div>
              <div class="md-cls-relation-grid">{rows}</div>
            </div>
          }
        });
        view! {
          <div class="md-cls-decode-body">
            <div class="md-cls-decode-grid">{pair}</div>
            {relation}
            <OnlineBlock online=online_now failed=failed_now />
          </div>
        }
          .into_any()
      }}
      <ModernPanelFoot>{move || t("radio.offline-parsing-uses-the")}</ModernPanelFoot>
    </ModernPanel>
  }
}
