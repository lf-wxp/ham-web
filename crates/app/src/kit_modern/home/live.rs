//! 首页「实时传播」：一次 `/api/solar` 拿到 SFI / K、传播等级与各波段条件。
//!
//! 为什么放在首页而不是只留 `/solar`：传播条件是业余无线电最有「现在是活的」感的读数，
//! 而首页不该为了一块读数打三次外部请求 —— 只接**一个**接口，复用
//! `fetch_external_json` 的 5 分钟离线缓存。
//!
//! 设计稿把这一块画成三张等宽的读数卡：太阳通量、地磁、当前最好的波段。每张卡
//! 右上角一枚状态标签、一个当前值、底部一条细波形（装饰）；点整卡进 `/solar`。

use crate::kit_modern::{MetricTone, ModernMetricCard};
use crate::ui::{Button, ButtonLink, Size, Variant};
use ham_web_core::solar::{
  self, BandCondition, PropagationLevel, condition_label_key, condition_tone, live_level,
  select_bands,
};
use leptos::prelude::*;
use leptos::task::spawn_local;
use serde::Deserialize;

use crate::data;
use crate::data::core_text_tracked;
use crate::i18n::{t, tf};

/// 服务端 `/api/solar` 的返回结构（只用首页要的字段）。
#[derive(Deserialize, Clone)]
struct SolarApi {
  #[serde(default)]
  updated: Option<String>,
  solar_flux: Option<i32>,
  k_index: Option<i32>,
  sunspots: Option<i32>,
  #[serde(default)]
  conditions: Vec<BandCondition>,
}

/// 当前时段（6:00–18:00 算白天）。
///
/// 只决定「首页显示哪一张条件表」，不参与任何计算：真正的传播预测在 `/solar`，
/// 那里两张表都列出来。
fn current_period() -> &'static str {
  if (6..18).contains(&js_sys::Date::new_0().get_hours()) {
    "day"
  } else {
    "night"
  }
}

/// 三张卡底部的细波形：只做「这一项在动」的装饰，不读历史数据。
const SFI_BARS: &[u8] = &[30, 45, 38, 62, 55, 70, 48];
const K_BARS: &[u8] = &[26, 40, 35, 52, 44, 58, 62];
const BAND_BARS: &[u8] = &[36, 30, 48, 42, 66, 54, 74];

#[component]
pub(super) fn Live() -> impl IntoView {
  let sfi = RwSignal::new(None::<i32>);
  let k = RwSignal::new(None::<i32>);
  let ssn = RwSignal::new(None::<i32>);
  let updated = RwSignal::new(String::new());
  let conditions = RwSignal::new(Vec::<BandCondition>::new());
  let loading = RwSignal::new(true);
  let failed = RwSignal::new(false);
  let period = RwSignal::new(current_period());
  // 波段表由「全量条件 + 当前时段」派生：换时段只换这张表，不重挂组件、不重新请求。
  let bands = Memo::new(move |_| select_bands(&conditions.get(), period.get()));

  let load = move || {
    loading.set(true);
    failed.set(false);
    spawn_local(async move {
      match data::fetch_external_json::<SolarApi>("/api/solar").await {
        Ok(api) => {
          sfi.set(api.solar_flux);
          k.set(api.k_index);
          ssn.set(api.sunspots);
          updated.set(api.updated.unwrap_or_default());
          conditions.set(api.conditions);
        }
        Err(_) => failed.set(true),
      }
      loading.set(false);
    });
  };
  load();

  // 首页常在标签页里挂一整天：跨过 18:00 要换表。每分钟重算一次本地小时，
  // 变了才写信号（写同一个值也会惊动订阅方重算，没必要）。
  if let Ok(handle) = leptos::leptos_dom::helpers::set_interval_with_handle(
    move || {
      let now = current_period();
      if period.get_untracked() != now {
        period.set(now);
      }
    },
    std::time::Duration::from_secs(60),
  ) {
    on_cleanup(move || handle.clear());
  }

  // 等级只由 K / SSN / SFI 决定；决定结论的指数缺失时显示「—」而不是编一个等级。
  let level = Memo::new(move |_| live_level(k.get(), ssn.get(), sfi.get()));
  let level_tone = move || match level.get() {
    Some(PropagationLevel::Excellent | PropagationLevel::Good) => MetricTone::Good,
    Some(PropagationLevel::Fair) => MetricTone::Warn,
    _ => MetricTone::Muted,
  };
  let level_tag = move || level.get().map(|l| core_text_tracked(l.label()));

  let k_tag = move || {
    k.get().map(|v| {
      if v <= 3 {
        t("home.live-quiet")
      } else {
        t("home.live-active")
      }
    })
  };
  let k_tone = move || match k.get() {
    Some(v) if v <= 3 => MetricTone::Good,
    Some(_) => MetricTone::Warn,
    None => MetricTone::Muted,
  };

  // 当前时段里条件最好的一条波段；同档取靠前的（规则与单测在 core 的 `best_band`）。
  let best_band = Memo::new(move |_| bands.with(|rows| solar::best_band(rows).cloned()));
  let band_value = move || {
    best_band
      .get()
      .map_or_else(|| "—".to_owned(), |b| b.band.clone())
  };
  let band_tag = move || {
    best_band
      .get()
      .and_then(|b| condition_label_key(&b.condition))
      .map(t)
  };
  let band_tone = move || {
    best_band.get().map_or(MetricTone::Muted, |b| {
      MetricTone::from_core(condition_tone(&b.condition))
    })
  };

  let sfi_value = move || sfi.get().map_or_else(|| "—".to_owned(), |v| v.to_string());
  let k_value = move || k.get().map_or_else(|| "—".to_owned(), |v| v.to_string());

  view! {
    // `data-pause-offscreen`：滚出视口时暂停读数卡的描边轮播与波形（无限循环）。
    <div class="md-home-section" aria-labelledby="home-live-title" data-pause-offscreen="">
      <div class="md-home-sect-head">
        <h2 id="home-live-title" class="md-home-sect-title">
          {move || t("home.live-title")}
        </h2>
        <span class="md-home-sect-note">
          {move || {
            let u = updated.get();
            if u.is_empty() {
              t("home.live-note-pending")
            } else {
              tf("home.live-note", &[&u])
            }
          }}
        </span>
      </div>

      {move || {
        failed
          .get()
          .then(|| {
            view! {
              <div class="md-live-failed">
                <span>{move || t("home.live-unavailable")}</span>
                <div class="md-live-failed-actions">
                  <Button
                    variant=Variant::Secondary
                    size=Size::Sm
                    on_click=Callback::new(move |_| load())
                  >
                    {move || t("exam.retry")}
                  </Button>
                  <ButtonLink variant=Variant::Secondary size=Size::Sm href="/solar">
                    {move || t("home.details")}
                  </ButtonLink>
                </div>
              </div>
            }
          })
      }}

      {move || {
        (!failed.get())
          .then(|| {
            view! {
              // `aria-busy`：读数从骨架变成真值时读屏能知道这一次更新已经结束。
              <div class="md-metric-grid" aria-busy=move || loading.get().to_string()>
                <ModernMetricCard
                  label=Signal::derive(move || t("home.solar-flux"))
                  value=Signal::derive(sfi_value)
                  tag=Signal::derive(level_tag)
                  tone=Signal::derive(level_tone)
                  loading=Signal::from(loading)
                  bars=SFI_BARS
                  href="/solar"
                />
                <ModernMetricCard
                  label=Signal::derive(move || t("home.geomagnetic"))
                  value=Signal::derive(k_value)
                  tag=Signal::derive(k_tag)
                  tone=Signal::derive(k_tone)
                  loading=Signal::from(loading)
                  bars=K_BARS
                  href="/solar"
                />
                <ModernMetricCard
                  label=Signal::derive(move || t("home.best-band"))
                  value=Signal::derive(band_value)
                  tag=Signal::derive(band_tag)
                  tone=Signal::derive(band_tone)
                  loading=Signal::from(loading)
                  bars=BAND_BARS
                  href="/solar"
                />
              </div>
            }
          })
      }}
    </div>
  }
}
