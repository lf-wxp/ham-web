//! 这条 DX 值不值得叫：方位与距离、这一小时的可靠度、路径与晨昏圈、日志里的新实体 / 新波段、
//! 已保存的 NEC 设计在该方位的增益——拼成一块，只在 `/callsign` 的结果区出现一次。
//!
//! 只**摆事实、不合成总分**：每一项独立给出，缺它需要的输入就留空并说明缺什么，不猜。
//! 事实的汇总在核心 `ham_web_core::dx_facts`（有单测）；NEC 增益用核心的 `ham_web_core::antenna_coverage::gain_toward`，
//! 与 `/nec` 的方向表是同一个数。状态机在 `dx_facts_state.rs`，与现代风 `DxPanel` 共用。

use leptos::prelude::*;

use super::dx_facts_state::{NecOutcome, use_dx_facts_state};
use crate::i18n::{t, tf};
use crate::ui::{Button, SimpleSelect, Size, Variant, card_title_class};
use crate::util::unique_id;

#[component]
pub(super) fn DxFactsBlock(
  /// 当前查询的呼号（已大写）。
  call: Signal<String>,
  /// 本台网格（可能为空）。
  home_grid: Signal<String>,
) -> impl IntoView {
  let state = use_dx_facts_state(call, home_grid);
  let select_id = unique_id("dx-nec-design");

  view! {
    <div class="space-y-3 border-t px-4 py-4" data-testid="dx-facts">
      <h3 class=card_title_class("")>{move || t("radio.dxf-title")}</h3>
      <p class="text-xs text-muted-foreground">{move || t("radio.dxf-intro")}</p>
      {move || {
        let f = state.found.get();
        let Some(entity) = f.entity else {
          return view! { <p class="text-sm text-muted-foreground" data-testid="dxf-no-entity">{t("radio.dxf-no-entity")}</p> }
            .into_any();
        };
        let blank_home = move || {
          view! { <span class="text-muted-foreground">{t("radio.fill-home-grid")}</span> }
        };
        view! {
          <dl class="space-y-2 text-sm">
            <div class="flex flex-wrap gap-x-3" data-testid="dxf-bearing">
              <dt class="w-32 shrink-0 text-xs text-muted-foreground">{t("radio.dxf-bearing")}</dt>
              <dd class="min-w-0">
                {match f.path {
                  Some(p) => {
                    view! {
                      <span class="font-mono tabular-nums">
                        {tf("radio.dxf-bearing-value", &[&format!("{:.0}", p.bearing_deg), &format!("{:.0}", p.distance_km)])}
                      </span>
                      <span class="ml-2 text-xs text-muted-foreground">{tf("radio.dxf-coarse", &[entity.name_en])}</span>
                    }
                      .into_any()
                  }
                  None => blank_home().into_any(),
                }}
              </dd>
            </div>

            <div class="flex flex-wrap gap-x-3" data-testid="dxf-reliability">
              <dt class="w-32 shrink-0 text-xs text-muted-foreground">{t("radio.dxf-reliability")}</dt>
              <dd class="min-w-0 space-y-1">
                {match (&f.reliability, f.path) {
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
                    view! {
                      <div class="text-xs text-muted-foreground">{stamp}</div>
                      <div class="flex flex-wrap gap-1.5">
                        {rows
                          .iter()
                          .map(|b| {
                            let pct = (b.reliability * 100.0).round() as u32;
                            view! {
                              <span
                                class="border px-1.5 py-0.5 font-mono text-xs tabular-nums"
                                data-band=b.band
                                data-reliability=pct.to_string()
                              >
                                {format!("{} {pct}%", b.band)}
                              </span>
                            }
                          })
                          .collect_view()}
                      </div>
                    }
                      .into_any()
                  }
                  (None, None) => blank_home().into_any(),
                  (None, Some(_)) => {
                    view! { <span class="text-muted-foreground">{t("radio.dxf-no-ssn")}</span> }.into_any()
                  }
                }}
              </dd>
            </div>

            <div class="flex flex-wrap gap-x-3" data-testid="dxf-terminator">
              <dt class="w-32 shrink-0 text-xs text-muted-foreground">{t("radio.dxf-terminator")}</dt>
              <dd class="min-w-0">
                {match f.terminator {
                  Some(tm) => {
                    let share = format!("{:.0}", tm.share_near * 100.0);
                    let min_km = format!("{:.0}", tm.min_km);
                    view! {
                      <span data-along=tm.along.to_string()>
                        {if tm.along {
                          tf("radio.dxf-terminator-along", &[&share, &min_km])
                        } else {
                          tf("radio.dxf-terminator-not", &[&share, &min_km])
                        }}
                      </span>
                    }
                      .into_any()
                  }
                  None => blank_home().into_any(),
                }}
              </dd>
            </div>

            <div class="flex flex-wrap gap-x-3" data-testid="dxf-standing">
              <dt class="w-32 shrink-0 text-xs text-muted-foreground">{t("radio.dxf-standing")}</dt>
              <dd class="min-w-0 space-y-0.5">
                {match &f.standing {
                  None => {
                    view! { <span class="text-muted-foreground">{t("radio.dxf-empty-log")}</span> }.into_any()
                  }
                  Some(s) => {
                    let new_bands = s.new_bands.join(" ");
                    let worked_bands = s.worked_bands.join(" ");
                    view! {
                      <div data-new-entity=s.new_entity.to_string()>
                        {if s.new_entity { t("radio.dxf-new-entity") } else { t("radio.dxf-worked-entity") }}
                      </div>
                      {(!s.new_bands.is_empty())
                        .then(|| {
                          view! {
                            <div data-testid="dxf-new-bands">{tf("radio.dxf-new-bands", &[&new_bands])}</div>
                          }
                        })}
                      {(!s.worked_bands.is_empty())
                        .then(|| {
                          view! {
                            <div data-testid="dxf-worked-bands">{tf("radio.dxf-worked-bands", &[&worked_bands])}</div>
                          }
                        })}
                    }
                      .into_any()
                  }
                }}
              </dd>
            </div>

            <div class="flex flex-wrap gap-x-3" data-testid="dxf-nec">
              <dt class="w-32 shrink-0 text-xs text-muted-foreground">{t("radio.dxf-nec")}</dt>
              <dd class="min-w-0 space-y-1.5">
                {if !state.has_options() {
                  view! {
                    <span class="text-muted-foreground">
                      {t("radio.dxf-no-design")}
                      <a href="/nec" class="ml-1 text-primary underline underline-offset-2">{t("radio.dxf-open-nec")}</a>
                    </span>
                  }
                    .into_any()
                } else if f.path.is_none() {
                  blank_home().into_any()
                } else {
                  let options = state.options();
                  view! {
                    <div class="flex flex-wrap items-center gap-2">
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
                    {move || {
                      state
                        .outcome
                        .get()
                        .map(|o| match o {
                          NecOutcome::Gain { name, freq_mhz, bearing, gain, loss } => {
                            view! {
                              <div data-testid="dxf-nec-result" data-gain=format!("{gain:.2}") data-loss=format!("{loss:.2}")>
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
                            view! { <div data-testid="dxf-nec-result" class="text-hp-text">{t("radio.dxf-unsolvable")}</div> }
                              .into_any()
                          }
                        })
                    }}
                  }
                    .into_any()
                }}
              </dd>
            </div>
          </dl>
        }
          .into_any()
      }}
      <p class="text-xs text-muted-foreground">{move || t("radio.dxf-note")}</p>
    </div>
  }
}
