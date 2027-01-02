//! 03 DX 判读 / VERDICT DESK：方位与距离、这一小时的可靠度、路径与晨昏圈、
//! 日志里的新实体 / 新波段、已保存的 NEC 设计在该方位的增益。
//!
//! 只**摆事实、不合成总分**：每一项独立成行，缺它需要的输入就留空并说明缺什么，不猜。
//! 事实的汇总在核心 `ham_web_core::dx_facts`；状态机在 `dx_facts_state.rs`，与像素风共用。
//! `data-testid` 与像素风一致（`dx-facts` / `dxf-*`），e2e 两套皮肤共用定位契约。

use leptos::prelude::*;

use super::super::dx_facts_state::{NecOutcome, use_dx_facts_state};
use super::labels::dx_count_text;
use crate::i18n::{t, tf};
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::{Button, SimpleSelect, Size, TextValue, Variant};
use crate::util::unique_id;

#[component]
pub(super) fn DxPanel(
  /// 当前查询的呼号（已大写）。
  call: Signal<String>,
  /// 本台网格（可能为空）。
  home_grid: Signal<String>,
) -> impl IntoView {
  let state = use_dx_facts_state(call, home_grid);
  let select_id = unique_id("dx-nec-design");

  view! {
    <ModernPanel
      class="md-cls-dx-panel"
      title_tag=PanelTitleTag::H2
      title_id="cls-dx-title"
      aria_labelledby="cls-dx-title"
      id="cls-dx"
      title=TextValue::i18n("knowledge.cls-dx-title")
      meta=TextValue::from(Signal::derive(dx_count_text))
    >
      <div class="md-cls-dx" data-testid="dx-facts">
        {move || {
          let f = state.found.get();
          let Some(entity) = f.entity else {
            return view! {
              <p class="md-cls-dx-no-entity" data-testid="dxf-no-entity">
                {t("radio.dxf-no-entity")}
              </p>
            }
              .into_any();
          };
          let blank_home = move || {
            view! { <span class="md-cls-dx-source">{t("radio.fill-home-grid")}</span> }
          };
          let bearing_body = match f.path {
            Some(path) => {
              view! {
                <b class="md-cls-dx-value md-mono">
                  {tf(
                    "radio.dxf-bearing-value",
                    &[&format!("{:.0}", path.bearing_deg), &format!("{:.0}", path.distance_km)],
                  )}
                </b>
                <span class="md-cls-dx-source">{tf("radio.dxf-coarse", &[entity.name_en])}</span>
              }
                .into_any()
            }
            None => blank_home().into_any(),
          };
          let reliability_body = match (&f.reliability, f.path) {
            (Some(rows), _) => {
              let w = state.when.get();
              let stamp = format!(
                "UTC {:02}:00 · {:04}-{:02}-{:02} · SSN {}",
                w.utc_hour.floor() as u32,
                w.year,
                w.month,
                w.day,
                state.ssn.get().map_or_else(|| "—".to_owned(), |s| format!("{s:.0}"))
              );
              let bands = rows
                .iter()
                .map(|b| {
                  let pct = (b.reliability * 100.0).round() as u32;
                  view! {
                    <span
                      class="md-cls-band"
                      data-band=b.band
                      data-reliability=pct.to_string()
                      data-hit=(pct > 0).then_some("1")
                    >
                      <b class="md-mono">{b.band}</b>
                      <span class="md-cls-band-pct md-mono">{format!("{pct}%")}</span>
                    </span>
                  }
                })
                .collect_view();
              view! {
                <div class="md-cls-stamp md-mono">{stamp}</div>
                <div class="md-cls-bands">{bands}</div>
                <span class="md-cls-dx-source">
                  {t("knowledge.cls-dx-reliability-hint")}
                </span>
              }
                .into_any()
            }
            (None, None) => blank_home().into_any(),
            (None, Some(_)) => {
              view! {
                <span class="md-cls-dx-source">{t("radio.dxf-no-ssn")}</span>
              }
                .into_any()
            }
          };
          let terminator_body = match f.terminator {
            Some(tm) => {
              let share = format!("{:.0}", tm.share_near * 100.0);
              let min_km = format!("{:.0}", tm.min_km);
              let text = if tm.along {
                tf("radio.dxf-terminator-along", &[&share, &min_km])
              } else {
                tf("radio.dxf-terminator-not", &[&share, &min_km])
              };
              view! {
                <span class="md-cls-dx-text" data-along=tm.along.to_string()>
                  {text}
                </span>
                <span class="md-cls-dx-source">
                  {t("knowledge.cls-dx-terminator-hint")}
                </span>
              }
                .into_any()
            }
            None => blank_home().into_any(),
          };
          let standing_body = match &f.standing {
            None => {
              view! {
                <span class="md-cls-dx-source">{t("radio.dxf-empty-log")}</span>
              }
                .into_any()
            }
            Some(standing) => {
              let new_bands = standing.new_bands.join(" ");
              let worked_bands = standing.worked_bands.join(" ");
              view! {
                <div class="md-cls-dx-text" data-new-entity=standing.new_entity.to_string()>
                  {if standing.new_entity {
                    t("radio.dxf-new-entity")
                  } else {
                    t("radio.dxf-worked-entity")
                  }}
                </div>
                {(!standing.new_bands.is_empty())
                  .then(|| {
                    view! {
                      <div class="md-cls-dx-source" data-testid="dxf-new-bands">
                        {tf("radio.dxf-new-bands", &[&new_bands])}
                      </div>
                    }
                  })}
                {(!standing.worked_bands.is_empty())
                  .then(|| {
                    view! {
                      <div class="md-cls-dx-source" data-testid="dxf-worked-bands">
                        {tf("radio.dxf-worked-bands", &[&worked_bands])}
                      </div>
                    }
                  })}
              }
                .into_any()
            }
          };
          let nec_body = if !state.has_options() {
            view! {
              <span class="md-cls-dx-source">
                {t("radio.dxf-no-design")}
                <a href="/nec" class="md-cls-link">
                  {t("radio.dxf-open-nec")}
                </a>
              </span>
            }
              .into_any()
          } else if f.path.is_none() {
            blank_home().into_any()
          } else {
            let options = state.options();
            let result = move || {
              state.outcome.get().map(|o| match o {
                NecOutcome::Gain {
                  name,
                  freq_mhz,
                  bearing,
                  gain,
                  loss,
                } => {
                  view! {
                    <div
                      class="md-cls-nec-result"
                      data-testid="dxf-nec-result"
                      data-gain=format!("{gain:.2}")
                      data-loss=format!("{loss:.2}")
                    >
                      {tf(
                        "radio.dxf-nec-result",
                        &[
                          &name,
                          &format!("{freq_mhz:.3}"),
                          &format!("{bearing:.0}"),
                          &format!("{gain:.1}"),
                          &format!("{loss:.1}"),
                        ],
                      )}
                    </div>
                  }
                    .into_any()
                }
                NecOutcome::Unsolvable => {
                  view! {
                    <div
                      class="md-cls-nec-result md-cls-nec-unsolvable"
                      data-testid="dxf-nec-result"
                    >
                      {t("radio.dxf-unsolvable")}
                    </div>
                  }
                    .into_any()
                }
              })
            };
            view! {
              <div class="md-cls-nec-row">
                <SimpleSelect
                  id=select_id.clone()
                  value=state.picked
                  on_change=Callback::new(move |v: String| state.picked.set(v))
                  options=options.clone()
                  aria_label=Signal::derive(move || t("radio.dxf-nec"))
                />
                // 按钮文案很长（西语「Calcular la ganancia en esa dirección」）：基类是定高 + 不换行，
                // 手机宽度下它自己就比容器宽，所以两套皮肤都允许换行。
                <Button
                  variant=Variant::Outline
                  size=Size::Sm
                  class="md-btn-wrap h-auto max-w-full whitespace-normal py-1.5 text-left"
                  disabled=Signal::derive(move || state.busy.get())
                  on_click=state.compute
                >
                  {move || if state.busy.get() { t("radio.dxf-computing") } else { t("radio.dxf-compute") }}
                </Button>
              </div>
              {result}
              <span class="md-cls-dx-source">
                {t("knowledge.cls-dx-nec-hint")}
              </span>
            }
              .into_any()
          };
          view! {
            <div class="md-cls-dx-rows">
              <div class="md-cls-dx-row" data-testid="dxf-bearing">
                <span class="md-cls-dx-label">{t("radio.dxf-bearing")}</span>
                <div class="md-cls-dx-body">{bearing_body}</div>
              </div>
              <div class="md-cls-dx-row" data-testid="dxf-reliability">
                <span class="md-cls-dx-label">{t("radio.dxf-reliability")}</span>
                <div class="md-cls-dx-body">{reliability_body}</div>
              </div>
              <div class="md-cls-dx-row" data-testid="dxf-terminator">
                <span class="md-cls-dx-label">{t("radio.dxf-terminator")}</span>
                <div class="md-cls-dx-body">{terminator_body}</div>
              </div>
              <div class="md-cls-dx-row" data-testid="dxf-standing">
                <span class="md-cls-dx-label">{t("radio.dxf-standing")}</span>
                <div class="md-cls-dx-body">{standing_body}</div>
              </div>
              <div class="md-cls-dx-row" data-testid="dxf-nec">
                <span class="md-cls-dx-label">{t("radio.dxf-nec")}</span>
                <div class="md-cls-dx-body">{nec_body}</div>
              </div>
            </div>
          }
            .into_any()
        }}
      </div>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("radio.dxf-note")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
