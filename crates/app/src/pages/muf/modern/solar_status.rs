//! 01 顶部太阳活动状态带：取到 / 获取中 / 取不到 / K ≥ 4 四种状态各有固定位置。
//!
//! 挂载时请求 `GET /api/solar`（HamQSL 快照，可选）；取到后把 SSN 填进输入框，
//! 用户手动改过就不再覆盖，点击「用实时数据更新 SSN」可重新填入。获取中不阻塞矩阵。

use leptos::prelude::*;

use super::HeatState;
use crate::i18n::{t, tf};
use crate::ui::{Button, Size, Variant};

#[component]
pub(super) fn SolarStatus(state: HeatState) -> impl IntoView {
  view! {
    <div class="md-muf-solar">
      {move || {
        let Some(live) = state.live.get() else {
          return if state.fetched.get() {
            view! {
              <p class="md-muf-solar-note" role="status">
                {move || t("tools.live-solar-data-unavailable")}
              </p>
            }
            .into_any()
          } else {
            view! {
              <p class="md-muf-solar-note" role="status">
                {move || t("tools.fetching-live-solar-activity")}
              </p>
            }
            .into_any()
          };
        };
        let sfi = format!("{:.0}", live.sfi);
        let ssn = format!("{:.0}", live.ssn);
        let a = live
          .a
          .map_or_else(|| "—".to_owned(), |v| format!("{v:.0}"));
        let k = live
          .k
          .map_or_else(|| "—".to_owned(), |v| format!("{v:.0}"));
        let geomagnetic = live.geomagnetic_alert();
        let line_args = [sfi, ssn, a, k.clone()];
        let k_arg = k;
        view! {
          <p class="md-muf-solar-line">
            {move || {
              tf(
                "common.live-solar-activity-source",
                &[&line_args[0], &line_args[1], &line_args[2], &line_args[3]],
              )
            }}
          </p>
          <Button
            variant=Variant::Outline
            size=Size::Sm
            on_click=Callback::new(move |_| state.apply_live())
          >
            {move || t("tools.update-ssn-from-live")}
          </Button>
          {if geomagnetic {
            view! {
              <p class="md-muf-solar-warn">
                {move || tf("common.geomagnetically-active-k-high", &[&k_arg])}
              </p>
            }
            .into_any()
          } else {
            ().into_any()
          }}
        }
        .into_any()
      }}
    </div>
  }
}
