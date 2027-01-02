//! 在线补全块：标题 + 字段清单、非空过滤的在线字段、无公开资料说明与失败提示。
//!
//! 数据只在点「在线查询」（或 `?call=` 首次打开）后出现；失败只在这块提示，本地解析不受影响。

use leptos::prelude::*;

use super::super::online_lookup::OnlineInfo;
use super::kv_row::KvRow;
use super::labels::{online_field_label, online_fields_text};
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon};
use crate::ui::TextValue;

#[component]
pub(super) fn OnlineBlock(
  /// 已按当前查询呼号过滤：换到别的呼号后旧资料自动退回空。
  online: Signal<Option<OnlineInfo>>,
  failed: Signal<bool>,
) -> impl IntoView {
  view! {
    <div class="md-cls-online">
      <div class="md-cls-online-head">
        <span class="md-label md-cls-online-title">
          {move || t("knowledge.cls-online-title")}
        </span>
        <span class="md-cls-online-fields">{move || online_fields_text()}</span>
      </div>
      {move || {
        if failed.get() {
          return view! {
            <p class="md-cls-online-note md-cls-online-fail">
              {move || t("radio.online-data-is-unavailable")}
            </p>
          }
            .into_any();
        }
        let Some(info) = online.get() else {
          return view! {
            <p class="md-cls-online-idle">{move || t("knowledge.cls-online-idle")}</p>
          }
            .into_any();
        };
        let fields: Vec<(&'static str, String)> = [
          ("name", info.name.clone()),
          ("qth", info.qth.clone()),
          ("grid", info.grid.clone()),
          ("country", info.country.clone()),
          ("source", info.source.clone()),
        ]
        .into_iter()
        .filter(|(_, value)| !value.trim().is_empty())
        .collect();
        let rows = fields
          .into_iter()
          .map(|(id, value)| {
            let label = online_field_label(id);
            view! {
              <KvRow
                label=TextValue::from(label)
                value=value
                mono=id == "grid"
              />
            }
          })
          .collect_view();
        let no_public = (info.source == "DXCC")
          .then(|| {
            view! {
              <p class="md-cls-online-note">
                <ModernIcon kind=MIcon::Info class="md-cls-online-ico" />
                <span>{move || t("radio.no-public-operator-data")}</span>
              </p>
            }
          });
        view! {
          <div class="md-cls-online-grid">{rows}</div>
          {no_public}
        }
          .into_any()
      }}
    </div>
  }
}
