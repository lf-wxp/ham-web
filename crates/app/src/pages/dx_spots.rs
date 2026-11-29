//! DX 实时热点：全球 DX Cluster 实时通联报告，支持按波段 / 模式筛选，对照本地日志标出需要的实体，
//! 并可在出现新 DXCC / 新波段 / 关注呼号时发浏览器通知（页面打开期间每分钟自动刷新）。

use std::collections::HashSet;
use std::time::Duration;

use ham_web_core::dx_watch::{
  AlertReason, AlertSettings, Need, OTHER, Worked, alert_key, band_of_khz as band_of, format_mhz,
  freq_label, mode_of_comment as mode_of,
};
use ham_web_core::dxcc::lookup;
use ham_web_core::grid::lat_lon_from_grid;
use ham_web_core::spot_bearing::{Heading, heading, is_six_meters, sector_counts};
use leptos::prelude::*;
use leptos::task::spawn_local;
use serde::Deserialize;

use crate::components::common::{EmptyState, Loading, PageContainer, PageHeader};
use crate::components::six_meter_summary::SixMeterSummary;
use crate::components::spot_heading::SpotHeading;
use crate::data;
use crate::i18n::{t, tf};
use crate::pages::log::use_log_store;
use crate::ui::{Button, Checkbox, ChipToggle, Field, Input, Size, Tooltip, Variant};
use crate::util::{notify, request_notify_permission, set_title, storage};

const ALERTS_KEY: &str = "dx-alerts";
const REFRESH: Duration = Duration::from_secs(60);

/// 服务端 `/api/spots` 返回的一条 spot。
#[derive(Deserialize, Clone)]
struct Spot {
  spotter: String,
  freq_khz: u32,
  dx: String,
  country: String,
  comment: String,
  #[serde(default)]
  rst: Option<String>,
  time: String,
}

/// 可筛选的波段。
const BANDS: &[&str] = &[
  "160m", "80m", "40m", "30m", "20m", "17m", "15m", "12m", "10m", "6m", "2m",
];
/// 可筛选的模式。
const MODES: &[&str] = &["CW", "SSB", "FT8", "FT4", "RTTY"];

/// 波段 → chip 着色样式（深色模式改用更亮的文字色以保证对比度）。
fn band_color(band: &str) -> &'static str {
  match band {
    "160m" => "border-destructive/30 bg-destructive/10 text-hp-text",
    "80m" => "border-gold/30 bg-gold/10 text-gold-text",
    "40m" => "border-gold/30 bg-gold/10 text-gold-text",
    "30m" => "border-gold/30 bg-gold/10 text-gold-text",
    "20m" => "border-win/30 bg-win/10 text-win-text",
    "17m" => "border-win/30 bg-win/10 text-win-text",
    "15m" => "border-win/30 bg-win/10 text-win-text",
    "12m" => "border-xp/30 bg-xp/10 text-xp-text",
    "10m" => "border-xp/30 bg-xp/10 text-xp-text",
    "6m" => "border-chart-4/30 bg-chart-4/10 text-chart-4",
    "2m" => "border-foreground/30 bg-foreground/5 text-foreground",
    _ => "border bg-inset text-muted-foreground",
  }
}

#[component]
pub fn DxSpotsPage() -> impl IntoView {
  set_title("shell.dx-spots");

  let store = use_log_store();
  let spots = RwSignal::new(Vec::<Spot>::new());
  let loading = RwSignal::new(true);
  let failed = RwSignal::new(false);
  let band_filter = RwSignal::new(None::<&'static str>);
  let mode_filter = RwSignal::new(None::<&'static str>);
  let needed_only = RwSignal::new(false);
  let has_log = Memo::new(move |_| store.logbook.with(|l| !l.entries.is_empty()));
  let needs = Memo::new(move |_| {
    let worked = store.logbook.with(|l| Worked::from_entries(&l.entries));
    spots.with(|list| {
      list
        .iter()
        .map(|s| worked.need(&s.dx, band_of(s.freq_khz)))
        .collect::<Vec<Need>>()
    })
  });
  let needed_count = Memo::new(move |_| needs.with(|n| n.iter().filter(|x| x.is_needed()).count()));

  // 本台位置（当前台站的网格中心）：6 m 的方位以它为原点。网格没填或不合法就是 `None`，
  // 页面如实提示，不假装有方位。别的页面改过台站信息后重新拉取时会重读。
  let home = RwSignal::new(None::<(f64, f64)>);
  let read_home = move || {
    home.set(lat_lon_from_grid(
      &store.active_station_untracked().gridsquare,
    ));
  };
  read_home();
  // 只给 6 m 的 spot 算方位（与 `spots` 一一对应）：每条要做一次 DXCC 前缀查询，别的波段用不上。
  let headings = Memo::new(move |_| {
    let home = home.get();
    spots.with(|list| {
      list
        .iter()
        .map(|s| {
          home
            .filter(|_| is_six_meters(s.freq_khz))
            .and_then(|h| heading(h, &s.dx, &s.comment))
        })
        .collect::<Vec<Option<Heading>>>()
    })
  });
  let six_counts = Memo::new(move |_| {
    headings.with(|hs| sector_counts(hs.iter().flatten().map(|h| h.bearing_deg)))
  });

  // 提醒设置与本次打开页面期间已提醒过的 spot。
  let alerts = RwSignal::new(storage::get_json::<AlertSettings>(ALERTS_KEY).unwrap_or_default());
  let show_alerts = RwSignal::new(false);
  let watch_input = RwSignal::new(alerts.with_untracked(|a| a.calls.join(" ")));
  let notified = StoredValue::new(HashSet::<String>::new());
  let update_alerts = move |f: &dyn Fn(&mut AlertSettings)| {
    alerts.update(|a| f(a));
    storage::set_json(ALERTS_KEY, &alerts.get_untracked());
    if alerts.with_untracked(AlertSettings::enabled) {
      request_notify_permission();
    }
  };
  // 把输入框里的草稿解析成关注列表并提交（失焦 / 回车触发，见下方 `Input` 的注释）。
  let commit_watch = move || {
    let calls: Vec<String> = watch_input
      .get_untracked()
      .split([' ', ',', '，'])
      .map(|s| s.trim().to_uppercase())
      .filter(|s| !s.is_empty())
      .collect();
    // 没变就不写：失焦与回车会连着触发两次，重复提交会白写一次存储。
    if alerts.with_untracked(|a| a.calls == calls) {
      return;
    }
    update_alerts(&|a| a.calls.clone_from(&calls));
  };
  Effect::new(move |_| {
    let settings = alerts.get();
    if !settings.enabled() {
      return;
    }
    let need_list = needs.get();
    let mut hits: Vec<String> = Vec::new();
    spots.with(|list| {
      for (s, need) in list.iter().zip(need_list) {
        let band = band_of(s.freq_khz);
        let Some(reason) = settings.reason(&s.dx, need) else {
          continue;
        };
        if !notified
          .try_update_value(|n| n.insert(alert_key(&s.dx, band)))
          .unwrap_or(false)
        {
          continue;
        }
        let why = match reason {
          AlertReason::Watched(p) => tf("radio.watching", &[&(p).to_string()]),
          AlertReason::NewDxcc => t("radio.new-dxcc"),
          AlertReason::NewBand => t("radio.new-band"),
        };
        hits.push(format!(
          "{} {} {} ({why})",
          s.dx,
          freq_label(s.freq_khz),
          t(mode_of(&s.comment))
        ));
      }
    });
    match hits.len() {
      0 => {}
      1..=3 => hits
        .iter()
        .for_each(|h| notify(&tf("radio.dx-spot", &[&(h).to_string()]))),
      n => notify(&tf("radio.dx-spot-and-more", &[&hits[0], &n.to_string()])),
    }
  });

  // 请求代数：手动刷新与每分钟轮询可能交叠，慢的旧响应不能盖掉新的。
  let generation = StoredValue::new(0u32);
  let load = move || {
    read_home();
    loading.set(true);
    failed.set(false);
    generation.update_value(|g| *g = g.wrapping_add(1));
    let mine = generation.get_value();
    spawn_local(async move {
      let result = data::fetch_external_json::<Vec<Spot>>("/api/spots").await;
      // 组件已卸载（`try_*` 返回 None）或已有更新的请求在途：丢弃这次结果。
      if generation.try_get_value() != Some(mine) {
        return;
      }
      match result {
        Ok(s) => {
          spots.try_set(s);
        }
        Err(_) => {
          failed.try_set(true);
        }
      }
      loading.try_set(false);
    });
  };

  load();
  if let Ok(handle) = set_interval_with_handle(
    move || {
      if alerts.try_with_untracked(AlertSettings::enabled) == Some(true) {
        load();
      }
    },
    REFRESH,
  ) {
    on_cleanup(move || handle.clear());
  }

  // 点击呼号一键记入日志。
  let add_to_log = move |dx: String, freq_khz: u32, comment: String| {
    // 上游没给出频率时留空，让用户之后在日志里补：写一个 `0` 进去就是一条看着合法的错误数据。
    let s = format_mhz(freq_khz).unwrap_or_default();
    let mode = mode_of(&comment);
    let mode = if mode == OTHER { "SSB" } else { mode };
    if !store.quick_add(&dx, &s, mode) {
      return; // 备份 / 恢复进行中：`quick_add` 已提示，不能再报「已记录」。
    }
    crate::ui::push_success(if s.is_empty() {
      tf("radio.logged-no-freq", &[&dx, mode])
    } else {
      tf("radio.logged-mhz", &[&dx, &s, mode])
    });
  };

  view! {
    <div class="min-h-svh animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.dx-spots")
        subtitle=move || t("radio.dx-cluster-global-real")
        actions=ViewFn::from(move || {
          view! {
            <Button
              variant=Variant::Outline
              size=Size::Sm
              loading=loading
              on_click=Callback::new(move |_| load())
            >
              {move || if loading.get() { t("radio.refreshing") } else { t("exam.refresh") }}
            </Button>
          }
        })
      />

      <PageContainer>
        <section class=crate::kit::card_class()>
          <h2 class=crate::cn::cn(&["flex items-center justify-between", crate::kit::card_title_class()])>
            {move || t("radio.live-dx-reports")}
            <span class="text-xs font-normal normal-case text-muted-foreground">
              {move || tf("radio.entry-count", &[&spots.with(Vec::len).to_string()])}
            </span>
          </h2>
          <div class="space-y-2 p-3">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="mr-1 text-xs text-muted-foreground">{move || t("radio.band")}</span>
              <ChipToggle
                active=Signal::derive(move || band_filter.get().is_none())
                on_change=Callback::new(move |_| band_filter.set(None))
              >
                {move || t("exam.all")}
              </ChipToggle>
              {BANDS
                .iter()
                .map(|b| {
                  let b = *b;
                  view! {
                    <ChipToggle
                      active=Signal::derive(move || band_filter.get() == Some(b))
                      on_change=Callback::new(move |on: bool| {
                        band_filter.set(if on { Some(b) } else { None })
                      })
                    >
                      {b}
                    </ChipToggle>
                  }
                })
                .collect_view()}
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="mr-1 text-xs text-muted-foreground">{move || t("log.mode")}</span>
              <ChipToggle
                active=Signal::derive(move || mode_filter.get().is_none())
                on_change=Callback::new(move |_| mode_filter.set(None))
              >
                {move || t("exam.all")}
              </ChipToggle>
              {MODES
                .iter()
                .map(|m| {
                  let m = *m;
                  view! {
                    <ChipToggle
                      active=Signal::derive(move || mode_filter.get() == Some(m))
                      on_change=Callback::new(move |on: bool| {
                        mode_filter.set(if on { Some(m) } else { None })
                      })
                    >
                      {m}
                    </ChipToggle>
                  }
                })
                .collect_view()}
            </div>
            {move || {
              (band_filter.get() == Some("6m")).then(|| {
                view! {
                  <SixMeterSummary
                    home_known=Signal::derive(move || home.get().is_some())
                    counts=Signal::derive(move || six_counts.get())
                  />
                }
              })
            }}
            {move || {
              has_log.get().then(|| {
                view! {
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="mr-1 text-xs text-muted-foreground">{move || t("radio.log")}</span>
                    <ChipToggle
                      active=needed_only
                      on_change=Callback::new(move |on: bool| needed_only.set(on))
                      title=Signal::derive(move || t("radio.show-only-entities-not"))
                    >
                      {move || tf("radio.needed-only", &[&needed_count.get().to_string()])}
                    </ChipToggle>
                  </div>
                }
              })
            }}
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="mr-1 text-xs text-muted-foreground">{move || t("radio.alerts")}</span>
              <ChipToggle
                active=Signal::derive(move || alerts.with(AlertSettings::enabled))
                on_change=Callback::new(move |_| show_alerts.update(|v| *v = !*v))
              >
                {move || {
                  let a = alerts.get();
                  if a.enabled() {
                    let mut parts = Vec::new();
                    if a.new_dxcc {
                      parts.push(t("radio.new-dxcc"));
                    }
                    if a.new_band {
                      parts.push(t("radio.new-band"));
                    }
                    if !a.calls.is_empty() {
                      parts.push(tf("radio.watched-count", &[&a.calls.len().to_string()]));
                    }
                    tf("radio.on", &[&(parts.join(" · ")).to_string()])
                  } else {
                    t("radio.set-up-alerts")
                  }
                }}
              </ChipToggle>
            </div>
            {move || {
              show_alerts.get().then(|| {
                view! {
                  <div class=crate::kit::tile_class("space-y-3")>
                    <div class="flex flex-wrap gap-x-5 gap-y-2">
                      // 两个开关各写一遍而不是抽 `toggle(label, …)` 闭包：词条字面量必须写在
                      // `t()` 的直接实参位，`check-i18n` 只采集直接调用，经参数中转会漏检。
                      <label class="flex items-center gap-2 text-sm">
                        <Checkbox
                          checked=Signal::derive(move || alerts.with(|a| a.new_dxcc))
                          on_change=Callback::new(move |on: bool| {
                            update_alerts(&|a| a.new_dxcc = on);
                          })
                        />
                        {move || t("radio.notify-on-new-dxcc")}
                      </label>
                      <label class="flex items-center gap-2 text-sm">
                        <Checkbox
                          checked=Signal::derive(move || alerts.with(|a| a.new_band))
                          on_change=Callback::new(move |on: bool| {
                            update_alerts(&|a| a.new_band = on);
                          })
                        />
                        {move || t("radio.notify-on-a-new")}
                      </label>
                    </div>
                    <Field
                      label=Signal::derive(move || t("radio.watched-callsigns-space-or"))
                      r#for="dx-watch-calls"
                    >
                      // 输入过程只改草稿，失焦或回车才提交：呼号支持通配符（`3Y*`），逐键提交会让
                      // `*` / `3Y*` 这类半截输入命中整张列表、批量弹通知，还把这些 spot 记进
                      // 「已提醒」，之后真正匹配时反而被去重掉。
                      <div on:focusout=move |_| commit_watch()>
                        <Input
                          id="dx-watch-calls"
                          value=watch_input
                          on_change=Callback::new(move |v: String| watch_input.set(v))
                          on_enter=Callback::new(move |()| commit_watch())
                          aria_label=Signal::derive(move || t("radio.watched-callsigns-space-or"))
                          placeholder="VP8* 3Y0J"
                          class="uppercase"
                        />
                      </div>
                    </Field>
                    <p class="text-xs text-muted-foreground">
                      {move || t("radio.once-enabled-the-page")}
                    </p>
                  </div>
                }
              })
            }}
          </div>
          <div class="p-2">
            {move || {
              // 只有「还没有任何数据」才整块换成加载态：后台轮询每分钟都会置 `loading`，
              // 若无条件替换，列表会闪成 spinner、滚动位置丢失。
              if loading.get() && spots.with(Vec::is_empty) {
                return view! {
                  <Loading label=Signal::derive(move || t("radio.fetching-live-spots")) class="py-8" />
                }
                .into_any();
              }
              // 「拉取失败」与「本来就没有」是两件事：前者要能就地重试，后者是正常结果。
              // 已有旧数据时失败不清空列表（继续展示上一次的结果，右上角按钮可重试）。
              if failed.get() && spots.with(Vec::is_empty) {
                return view! {
                  <EmptyState
                    title=Signal::derive(move || t("radio.live-spots-are-unavailable"))
                    description=Signal::derive(move || t("radio.check-the-network-then"))
                    actions=ViewFn::from(move || {
                      view! {
                        <Button
                          variant=Variant::Outline
                          size=Size::Sm
                          on_click=Callback::new(move |_| load())
                        >
                          {move || t("exam.retry")}
                        </Button>
                      }
                    })
                  />
                }
                .into_any();
              }
              if spots.with(Vec::is_empty) {
                return view! {
                  <EmptyState title=Signal::derive(move || t("radio.no-live-spots-at-the")) />
                }
                .into_any();
              }
              let list = spots.get();
              let band = band_filter.get();
              let mode = mode_filter.get();
              let only_needed = needed_only.get();
              let need_list = needs.get();
              let head_list = headings.get();
              let filtered: Vec<(Spot, Need, Option<Heading>)> = list
                .into_iter()
                .zip(need_list)
                .zip(head_list)
                .map(|((s, n), h)| (s, n, h))
                .filter(|(s, n, _)| {
                  band.is_none_or(|b| band_of(s.freq_khz) == b)
                    && mode.is_none_or(|m| mode_of(&s.comment) == m)
                    && (!only_needed || matches!(n, Need::NewDxcc | Need::NewBand))
                })
                .collect();
              if filtered.is_empty() {
                return view! {
                  <EmptyState title=Signal::derive(move || t("radio.no-reports-for-the")) />
                }
                .into_any();
              }
              view! {
                <div class="divide-y">
                  {filtered
                    .iter()
                    .map(|(s, need, head)| {
                      let freq = s.freq_khz;
                      let dx = s.dx.clone();
                      let country = if s.country.is_empty() {
                        lookup(&s.dx).map(|e| e.name.to_owned()).unwrap_or_default()
                      } else {
                        s.country.clone()
                      };
                      let badge = match need {
                        Need::NewDxcc => Some((t("radio.new-dxcc"), "border-win/40 bg-win/15 text-win-text")),
                        Need::NewBand => Some((t("radio.new-band"), "border-xp/40 bg-xp/15 text-xp-text")),
                        Need::Worked => Some((t("radio.worked-badge"), "text-muted-foreground")),
                        Need::None => None,
                      };
                      // 订阅 `alerts`：提交关注列表后，行内「已关注」徽标要随之更新。
                      let watched = alerts.with(|a| {
                        matches!(a.reason(&s.dx, Need::None), Some(AlertReason::Watched(_)))
                      });
                      let comment = s.comment.clone();
                      let comment_mode = comment.clone();
                      let rst = s.rst.clone();
                      let time = s.time.clone();
                      let spotter = s.spotter.clone();
                      let dx_btn = dx.clone();
                      let comment_btn = comment.clone();
                      view! {
                        // 三段：①「呼号 + 国家」「频率」「波段」；② 模式 / 需要度 / 关注 + 时间 + 报告者；
                        // ③ 备注（至多两行）。以前是一整行 flex-wrap，备注是唯一可压缩的子项，
                        // 在 390px 下被挤到 30–50px、只剩「FT8…」。
                        <div data-slot="spot-row" class="space-y-1 px-3 py-2.5">
                          <div class="flex items-center gap-x-3">
                            // 刻意的例外：热点表格行内的紧凑多行内容按钮（呼号 + 国家），
                            // `ui::Button` 的像素风高度与内边距会把行高撑开、破坏表格密度。
                            // `min-h-11`：整块是可点区域，触屏上不能低于 44px。
                            <button
                              type="button"
                              class="min-h-11 min-w-0 flex-1 text-left"
                              title=move || t("radio.click-to-log")
                              on:click=move |_| add_to_log(dx_btn.clone(), freq, comment_btn.clone())
                            >
                              <div class="font-mono text-sm text-primary">{dx.clone()}</div>
                              {if country.is_empty() {
                                view! { <div></div> }.into_any()
                              } else {
                                view! {
                                  <div class="truncate text-xs text-muted-foreground">{country.clone()}</div>
                                }
                                .into_any()
                              }}
                            </button>
                            <span class="shrink-0 font-mono text-sm tabular-nums">{freq_label(freq)}</span>
                            {(freq != 0).then(|| view! {
                              <span
                                class=format!("shrink-0 border px-1.5 py-0.5 text-xs {}", band_color(band_of(freq)))
                              >
                                {move || t(band_of(freq))}
                              </span>
                            })}
                          </div>
                          <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span class="shrink-0 border px-1.5 py-0.5 text-xs text-muted-foreground">
                              {move || t(mode_of(&comment_mode))}
                            </span>
                            {rst.map(|rst| view! {
                              <span class="shrink-0 border px-1.5 py-0.5 text-xs tabular-nums" title=move || t("radio.rst")>{rst}</span>
                            })}
                            {badge.map(|(text, class)| view! {
                              <span class=format!("shrink-0 border px-1.5 py-0.5 text-xs {class}")>{text}</span>
                            })}
                            {watched.then(|| view! {
                              <span class="shrink-0 border border-gold/40 bg-gold/15 px-1.5 py-0.5 text-xs text-gold-text">{move || t("radio.watched")}</span>
                            })}
                            <span class="ml-auto shrink-0 text-xs text-muted-foreground">{time.clone()}</span>
                            <Tooltip label=Signal::derive(move || t("radio.spotter"))>
                              <span class="shrink-0 text-xs text-muted-foreground">
                                {spotter.clone()}
                              </span>
                            </Tooltip>
                          </div>
                          {(!comment.is_empty()).then(|| view! {
                            <p class="line-clamp-2 break-words text-sm text-muted-foreground">
                              {comment.clone()}
                            </p>
                          })}
                          {head.clone().map(|h| view! { <SpotHeading heading=h /> })}
                        </div>
                      }
                    })
                    .collect_view()}
                </div>
              }
              .into_any()
            }}
          </div>
        </section>

        <p class="text-xs text-muted-foreground">
          {move || t("radio.data-comes-from-the")}
        </p>
      </PageContainer>
    </div>
  }
}
