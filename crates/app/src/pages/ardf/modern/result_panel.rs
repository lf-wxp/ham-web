//! 03 交汇定位的结果台：状态芯片 + 几何示意 + 坐标 + 网格 / 椭圆 / 残差读数 +
//! 告警 + 本地计算注。
//!
//! 结果区挂 `aria-live="polite"`；`Memo` 只在结果真的变化时通知，敲键不会反复念同一段。
//! 六态（待输入 / 非法 / 平行 / 有解 / 椭圆过大 / 身后）按当前输入只显示一态；
//! 有解时的几何示意与读数区用 `Show` 在一次「无解 → 有解」时挂载，之后随输入增量更新：
//! `ArdfPlotSvg` 复用同一实例与尺寸观察器，不在每次按键重建。
//! 有解时几何示意由 `df_plot` 按真实交点与椭圆现算，椭圆等比放大并标注「示意」。

use ham_web_core::ardf::ardf_df_rows;
use ham_web_core::df_fix::{DfOutcome, UNRELIABLE_MAJOR_M};
use leptos::prelude::*;

use super::labels::{
  behind_text, ellipse_sub_text, ellipse_value_text, fix_state_key, grid_value, lat_value_text,
  lon_value_text, rms_sub_text, rms_value_text, state_code, state_text, used_text,
};
use super::plot_svg::{ArdfPlotSvg, FixPlot};
use crate::i18n::t;

#[component]
pub(super) fn ArdfResultPanel(outcome: Memo<DfOutcome>) -> impl IntoView {
  let plot_data: Memo<Option<FixPlot>> = Memo::new(move |_| match outcome.get() {
    DfOutcome::Fix { fix, bearings } => Some((fix, bearings)),
    _ => None,
  });
  let state_key = Memo::new(move |_| match outcome.get() {
    DfOutcome::NeedMore => "waiting",
    DfOutcome::BadInput => "invalid",
    DfOutcome::Parallel => "parallel",
    DfOutcome::Fix { fix, .. } => fix_state_key(&fix),
  });
  view! {
    <section class="md-ardf-result" aria-live="polite">
      <div class="md-ardf-result-head">
        <span class="md-ardf-state" data-state=move || state_key.get()>
          <i aria-hidden="true"></i>
          <b class="md-mono">{move || state_code(state_key.get())}</b>
          <span>{move || state_text(state_key.get())}</span>
        </span>
        {move || {
          plot_data
            .get()
            .map(|(fix, _)| {
              view! {
                <span class="md-ardf-used md-mono">
                  {used_text(fix.used, ardf_df_rows())}
                </span>
              }
            })
        }}
      </div>
      {move || {
        let text = match outcome.get() {
          DfOutcome::NeedMore => Some(t("ardf.df-need-more")),
          DfOutcome::BadInput => Some(t("ardf.df-bad-input")),
          DfOutcome::Parallel => Some(t("ardf.df-parallel")),
          DfOutcome::Fix { .. } => None,
        };
        text.map(|text| view! { <p class="md-ardf-result-msg">{text}</p> })
      }}
      <Show when=move || plot_data.get().is_some()>
        <div class="md-ardf-plot">
          <ArdfPlotSvg data=plot_data />
          <p class="md-ardf-plot-note">{t("knowledge.ardf-plot-note")}</p>
        </div>
        <div class="md-ardf-coord">
          <div>
            <span>{t("knowledge.ardf-col-lat")}</span>
            <b class="md-mono">
              {move || {
                plot_data.get().map_or_else(String::new, |(fix, _)| lat_value_text(fix.lat))
              }}
            </b>
          </div>
          <div>
            <span>{t("knowledge.ardf-col-lon")}</span>
            <b class="md-mono">
              {move || {
                plot_data.get().map_or_else(String::new, |(fix, _)| lon_value_text(fix.lon))
              }}
            </b>
          </div>
        </div>
        <div>
          <div class="md-ardf-readout">
            <span>{t("knowledge.ardf-grid-label")}</span>
            <b class="md-mono">
              {move || plot_data.get().map_or_else(String::new, |(fix, _)| grid_value(&fix))}
            </b>
            <i>{t("knowledge.ardf-grid-unit")}</i>
          </div>
          <div class="md-ardf-readout">
            <span>{t("knowledge.ardf-ellipse-label")}</span>
            <b class="md-mono">
              {move || {
                plot_data.get().map_or_else(String::new, |(fix, _)| ellipse_value_text(&fix))
              }}
            </b>
            <i>
              {move || {
                plot_data.get().map_or_else(String::new, |(fix, _)| ellipse_sub_text(&fix))
              }}
            </i>
          </div>
          <div class="md-ardf-readout">
            <span>{t("knowledge.ardf-readguide-rms")}</span>
            <b class="md-mono">
              {move || {
                plot_data.get().map_or_else(String::new, |(fix, _)| rms_value_text(&fix))
              }}
            </b>
            <i>
              {move || {
                plot_data.get().map_or_else(String::new, |(fix, _)| rms_sub_text(fix.used))
              }}
            </i>
          </div>
        </div>
        {move || {
          plot_data
            .get()
            .filter(|(fix, _)| fix.semi_major_m > UNRELIABLE_MAJOR_M)
            .map(|_| view! { <p class="md-ardf-warning">{t("ardf.df-wide")}</p> })
        }}
        {move || {
          plot_data
            .get()
            .map(|(fix, _)| fix.behind)
            .filter(|count| *count > 0)
            .map(|count| view! { <p class="md-ardf-warning">{behind_text(count)}</p> })
        }}
      </Show>
      <p class="md-ardf-result-note">{t("knowledge.ardf-result-note")}</p>
    </section>
  }
}
