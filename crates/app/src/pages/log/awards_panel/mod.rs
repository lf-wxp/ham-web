mod apply_body;
mod apply_sheet;
pub(super) use apply_body::DxccApplyBody;
pub(super) use apply_sheet::DxccApplySheet;

use crate::i18n::{t, tf};
use ham_web_core::award_apply::ApplyRow;
use ham_web_core::award_progress::{
  AwardProgress, CONTINENTS, DXCC_TARGET, IOTA_TARGET, Progress, WAS_TARGET, WAZ_TARGET,
  WPX_TARGET, award_gaps, vucc_target,
};
use leptos::prelude::*;

use crate::components::common::ProgressRow;
use crate::ui::{RadioGroup, RadioGroupItem, Tooltip};

fn count<T: Ord>(p: &Progress<T>, confirmed: bool) -> usize {
  if confirmed {
    p.confirmed.len()
  } else {
    p.worked.len()
  }
}

/// 日志联动的奖状进度：DXCC / WAZ / WAC / VUCC。
///
/// `apply_open` 由上层持有：本组件在日志页的响应式闭包里创建，日志一变就整体重建，
/// 展开态放在内部会被重置（见 `DxccApplySheet`）。
#[component]
pub(super) fn AwardsPanel(
  /// 按统计口径算出的奖状进度与 DXCC 申请表：`LogStore::derived` 上的会话级缓存，
  /// 日志没变时再进页面不重算（此前每次挂载都对全部通联算一遍）。
  awards: Memo<AwardProgress>,
  dxcc_sheet: Memo<Vec<ApplyRow>>,
  apply_open: RwSignal<bool>,
) -> impl IntoView {
  let confirmed = RwSignal::new(false);

  view! {
    <section id="awards" class=crate::kit::card_class_with("scroll-mt-24")>
      <div class="flex flex-wrap items-center gap-2 border-b px-4 py-3">
        <h3 class="mr-auto text-sm">{move || t("log.award-progress")}</h3>
        <RadioGroup
          value=Signal::derive(move || {
            if confirmed.get() { "confirmed" } else { "worked" }.to_owned()
          })
          on_change=Callback::new(move |v: String| confirmed.set(v == "confirmed"))
          aria_label=Signal::derive(move || t("log.award-progress"))
          class="flex items-center gap-4"
        >
          <label class=format!("{} text-xs", crate::kit::check_row_class())>
            <RadioGroupItem value="worked" />
            {move || t("log.worked")}
          </label>
          <label class=format!("{} text-xs", crate::kit::check_row_class())>
            <RadioGroupItem value="confirmed" />
            {move || t("log.confirmed-qsl")}
          </label>
        </RadioGroup>
      </div>
      {move || {
        let c = confirmed.get();
        // 借用缓存里的那一份，不克隆；不订阅 `awards`：日志一变，上层会把本面板整体重建。
        awards.with_untracked(|p| {
          let mut bands: Vec<(String, usize)> = p
            .dxcc_by_band
            .iter()
            .map(|(b, x)| (b.clone(), count(x, c)))
            .filter(|(_, n)| *n > 0)
            .collect();
          bands.sort_by_key(|(_, n)| std::cmp::Reverse(*n));
          let modes: Vec<(&'static str, usize)> = ["CW", "Phone", "Digital"]
            .into_iter()
            .map(|m| (m, p.dxcc_by_mode.get(m).map_or(0, |x| count(x, c))))
            .collect();
          let vucc: Vec<(String, usize, usize)> = p
            .vucc
            .iter()
            .filter_map(|(b, x)| Some((b.clone(), count(x, c), vucc_target(b)?)))
            .filter(|(_, n, _)| *n > 0)
            .collect();
          let zones = if c { &p.waz.confirmed } else { &p.waz.worked };
          let conts = if c { &p.wac.confirmed } else { &p.wac.worked };
          let gaps = award_gaps(p, c);
          view! {
            <div class="space-y-5 p-4">
              {(!gaps.is_empty()).then(|| view! {
                <div class=crate::kit::tile_class("")>
                  <div class="mb-1.5 text-xs">{move || t("log.sprint-suggestions")}</div>
                  <div class="flex flex-wrap gap-1.5">
                    {gaps
                      .iter()
                      .take(3)
                      .map(|g| {
                        view! {
                          <span class="border bg-background px-2.5 py-1 text-xs">
                            {tf("log.needs-more", &[g.label, &g.remaining().to_string()])}
                          </span>
                        }
                      })
                      .collect_view()}
                  </div>
                  <p class="mt-1.5 text-xs text-muted-foreground">{move || t("log.closer-to-the-goal")}</p>
                </div>
              })}
              <div class="space-y-3">
                <ProgressRow label="DXCC" done=count(&p.dxcc, c) target=DXCC_TARGET mark_done=true />
                <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  {modes
                    .into_iter()
                    .map(|(m, n)| view! {
                      <span>{m} " " <span class="tabular-nums text-foreground">{n}</span></span>
                    })
                    .collect_view()}
                </div>
                {(!bands.is_empty()).then(|| view! {
                  <div class="flex flex-wrap gap-1.5">
                    {bands
                      .into_iter()
                      .map(|(b, n)| view! {
                        <span class=crate::kit::tile_class("px-2.5 py-0.5 text-xs")>
                          {b} " " <span class="tabular-nums">{n}</span>
                        </span>
                      })
                      .collect_view()}
                  </div>
                })}
              </div>

              <div class="space-y-2">
                <ProgressRow label=t("log.waz-cq-zones") done=zones.len() target=WAZ_TARGET mark_done=true />
                <div class="grid grid-cols-10 gap-1">
                  {(1..=40u8)
                    .map(|z| {
                      let on = zones.contains(&z);
                      let tip = tf("log.cq-zone", &[&z.to_string()]);
                      view! {
                        <Tooltip label=tip>
                          <span
                            class=if on {
                              "w-full bg-primary py-0.5 text-center text-xs tabular-nums text-primary-foreground"
                            } else {
                              "w-full bg-muted py-0.5 text-center text-xs tabular-nums text-muted-foreground"
                            }
                          >
                            {z}
                          </span>
                        </Tooltip>
                      }
                    })
                    .collect_view()}
                </div>
              </div>

              <div class="space-y-2">
                <ProgressRow label=t("log.wac-six-continents") done=conts.len() target=CONTINENTS.len() mark_done=true />
                <div class="flex flex-wrap gap-1.5">
                  {CONTINENTS
                    .iter()
                    .map(|(code, name)| {
                      let on = conts.contains(code);
                      view! {
                        <span class=if on {
                          "bg-primary px-2.5 py-0.5 text-xs text-primary-foreground"
                        } else {
                          "border px-2.5 py-0.5 text-xs text-muted-foreground"
                        }>
                          {format!("{name} {code}")}
                        </span>
                      }
                    })
                    .collect_view()}
                </div>
              </div>

              {(!vucc.is_empty()).then(|| view! {
                <div class="space-y-3">
                  {vucc
                    .into_iter()
                    .map(|(b, n, target)| {
                      let label = if b == "SAT" { t("log.vucc-satellite") } else { format!("VUCC {b}") };
                      view! { <ProgressRow label=label done=n target=target mark_done=true /> }
                    })
                    .collect_view()}
                </div>
              })}

              <div class="space-y-3">
                <div class="flex items-center justify-between text-xs">
                  <span>{"DXCC Challenge"}</span>
                  <span class="tabular-nums text-muted-foreground">{p.dxcc_challenge}</span>
                </div>
                <ProgressRow label="WPX" done=count(&p.wpx, c) target=WPX_TARGET mark_done=true />
                <ProgressRow label=t("log.was-award-label") done=count(&p.was, c) target=WAS_TARGET mark_done=true />
                <ProgressRow label=t("log.iota-award-label") done=count(&p.iota, c) target=IOTA_TARGET mark_done=true />
              </div>

              <p class="text-xs text-muted-foreground">
                {move || t("log.records-without-a-cq")}
              </p>
            </div>
          }
        })
      }}

      <DxccApplySheet sheet=dxcc_sheet open=apply_open />
    </section>
  }
}
