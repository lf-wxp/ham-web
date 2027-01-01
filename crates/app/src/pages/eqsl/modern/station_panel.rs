//! 03 Station Location 面板：本台档案 + DXCC 表算出的 5 项 TQSL 字段（齐全时）与未填全空态。
//!
//! 与像素版共用同一份派生：`Memo` 调 `lotw_station_fields(active_station())`，字段齐全才给
//! 五项 + 复制按钮；未填全时只给提示与 `/log` 的本台信息入口，分区留空、不猜值。复制顺序
//! 照 TQSL 对话框（呼号 → DXCC 实体 → CQ 分区 → ITU 分区 → 网格），文本构造与像素版共用
//! `eqsl::station_copy_text`；只有剪贴板真的写入成功才切完成态，失败走 `learning.copy-failed`。

use std::time::Duration;

use ham_web_core::eqsl::{LOTW_FIELD_META, lotw_station_fields};
use leptos::prelude::*;

use super::field_row::EqslFieldRow;
use super::labels::{field_label_text, field_source_text};
use crate::data::kt_tracked;
use crate::i18n::{t, tf, tf_parts};
use crate::kit_modern::{MIcon, ModernIcon, ModernPanel, PanelTitleTag};
use crate::pages::eqsl::{copy_to_clipboard, station_copy_text};
use crate::pages::log::use_log_store;
use crate::ui::{Button, ButtonLink, Size, TextValue, Variant};
use crate::util::js_error_message;

/// 复制完成后对勾与绿色描边停留的时长（与设计板 `S9.motion.toastDwell` 的 1.8s 一致）。
const COPIED_DWELL: Duration = Duration::from_millis(1800);

#[component]
pub(super) fn EqslStationPanel() -> impl IntoView {
  let store = use_log_store();
  let fields = Memo::new(move |_| lotw_station_fields(&store.active_station()));
  let copied = RwSignal::new(false);
  // 完成态计时句柄：连续点击时先清掉上一次的定时器，避免前一次点击把刚点亮的对勾提前复位。
  let dwell_timer: StoredValue<Option<TimeoutHandle>> = StoredValue::new(None);
  let clear_dwell = move || {
    if let Some(handle) = dwell_timer.get_value() {
      handle.clear();
    }
    let _ = dwell_timer.try_set_value(None);
  };
  on_cleanup(clear_dwell);
  let arm_dwell = move || {
    clear_dwell();
    let handle = set_timeout_with_handle(
      move || {
        let _ = copied.try_set(false);
        let _ = dwell_timer.try_set_value(None);
      },
      COPIED_DWELL,
    )
    .ok();
    let _ = dwell_timer.try_set_value(handle);
  };

  let copy = move |_| {
    let text = station_copy_text(&fields.get_untracked(), "log.grid");
    leptos::task::spawn_local(async move {
      match copy_to_clipboard(&text).await {
        Ok(()) => {
          crate::ui::push_success(t("learning.copied-to-clipboard"));
          copied.set(true);
          arm_dwell();
        }
        Err(e) => crate::ui::push_error(tf("learning.copy-failed", &[&js_error_message(&e)])),
      }
    });
  };
  let on_copy = Callback::new(copy);

  view! {
    <ModernPanel
      class="md-eqsl-station-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-eqsl-station-title"
      aria_labelledby="md-eqsl-station-title"
      id="md-eqsl-station"
      title=TextValue::i18n("knowledge.eqsl-station-title")
      meta=TextValue::i18n("knowledge.eqsl-station-meta")
    >
      {move || {
        let f = fields.get();
        if !f.is_complete() {
          return view! {
            <div class="md-eqsl-empty">
              <p>{move || t("knowledge.eqsl-empty")}</p>
              <ButtonLink href="/log" variant=Variant::Outline size=Size::Compact>
                {move || t("log.station-info")}
                <span aria-hidden="true">" →"</span>
              </ButtonLink>
            </div>
          }
            .into_any();
        }
        let zone = |z: Option<u8>| z.map(|z| z.to_string()).unwrap_or_default();
        let rows = LOTW_FIELD_META
          .iter()
          .map(|meta| {
            let value = match meta.key {
              "callsign" => f.callsign.clone(),
              "dxcc" => format!(
                "{} · {}",
                f.dxcc_name.map(kt_tracked).unwrap_or_default(),
                f.dxcc.unwrap_or_default()
              ),
              "cq" => zone(f.cq_zone),
              "itu" => zone(f.itu_zone),
              "grid" => f.gridsquare.clone(),
              _ => String::new(),
            };
            view! {
              <EqslFieldRow
                label=field_label_text(meta.key)
                value=value
                source=field_source_text(meta.source)
              />
            }
          })
          .collect_view();
        view! {
          <div class="md-eqsl-field-head">
            <span class="md-label">{move || t("knowledge.eqsl-station-order")}</span>
            <span
              class="md-eqsl-copy"
              data-state=move || if copied.get() { "done" } else { "idle" }
            >
              <Button
                variant=Variant::Outline
                size=Size::Compact
                on_click=on_copy
              >
                {move || {
                  if copied.get() {
                    view! { <ModernIcon kind=MIcon::Check class="md-eqsl-copy-ico" /> }
                      .into_any()
                  } else {
                    view! { <ModernIcon kind=MIcon::Clipboard class="md-eqsl-copy-ico" /> }
                      .into_any()
                  }
                }}
                <span>{move || t("log.tqsl-copy")}</span>
              </Button>
            </span>
          </div>
          <div class="md-eqsl-fields">{rows}</div>
          <p class="md-eqsl-field-warn">
            <ModernIcon kind=MIcon::Info class="md-eqsl-warn-ico" />
            <span>
              {move || {
                let parts = tf_parts("knowledge.eqsl-my-warn");
                let part = |i: usize| parts.get(i).cloned().unwrap_or_default();
                view! {
                  {part(0)}
                  <b class="md-eqsl-warn-code md-mono">"MY_*"</b>
                  {part(1)}
                }
              }}
            </span>
          </p>
        }
          .into_any()
      }}
    </ModernPanel>
  }
}
