//! EME 月面反射：知识速查 + 月球位置 / 窗口计划器。
//!
//! 两套皮肤各一份视图：现代风按设计板 `eme` 落成 S9「地月地链路台」
//! （`modern/`：页头链路仪 → 01 计划器 → 02 仰角剖面与时刻表 → 03 窗口条 →
//! 04 五概念卡 → 05 设备要求台账 → 06 操作要点）；像素风保留旧版
//! 「计划器卡 + 核心概念 + 三列表格 + 要点」（`pixel/`）。两套皮肤共用
//! `ham_web_core::eme` / `eme_plan` / `moon` 的原文与计算。

mod modern;
mod pixel;

use ham_web_core::eme::EME_DEFAULT_BAND_MHZ;
use ham_web_core::eme_plan::{self, Plan};
use leptos::prelude::*;

use crate::i18n::t;
use crate::pages::log::use_log_store;
use crate::util::set_title;

/// 浏览器当前时刻（Unix 秒）；「按此刻刷新」只重取这一个值。
fn now_secs() -> f64 {
  js_sys::Date::now() / 1000.0
}

/// 两套皮肤的控件不同，但清空输入、重新计算和刷新时刻的语义必须一致。
#[derive(Clone, Copy)]
struct PlannerState {
  my_grid: RwSignal<String>,
  dx_grid: RwSignal<String>,
  band: RwSignal<String>,
  min_el: RwSignal<String>,
  el_invalid: Signal<bool>,
  now: RwSignal<f64>,
  plan: Memo<Option<Plan>>,
}

impl PlannerState {
  fn new() -> Self {
    let my_grid = RwSignal::new(use_log_store().active_station_untracked().gridsquare);
    let dx_grid = RwSignal::new(String::new());
    let band = RwSignal::new(EME_DEFAULT_BAND_MHZ.to_string());
    let min_el = RwSignal::new("5".to_owned());
    let threshold = Memo::new(move |_| min_el.with(|v| eme_plan::parse_min_el(v)));
    let el_invalid = Signal::derive(move || threshold.get().is_none());
    let now = RwSignal::new(now_secs());
    let plan = Memo::new(move |_| {
      let el = threshold.get()?;
      let mhz = band.read().parse().ok()?;
      eme_plan::plan(&my_grid.read(), &dx_grid.read(), mhz, el, now.get())
    });
    Self {
      my_grid,
      dx_grid,
      band,
      min_el,
      el_invalid,
      now,
      plan,
    }
  }

  fn empty_reason(self) -> String {
    if self.el_invalid.get() {
      t("knowledge.eme-invalid-el")
    } else {
      t("radio.eme-need-grid")
    }
  }
}

/// EME 月面反射页。
#[component]
pub fn EmePage() -> impl IntoView {
  set_title("shell.eme-moonbounce");
  if crate::kit::is_modern_at_mount() {
    // 像素风视图走 KnowledgePage 外壳，由外壳挂词典；现代风页头不经过 KnowledgePage，需要在这里订阅。
    crate::data::use_knowledge_i18n();
    return view! { <modern::ModernEmePage /> }.into_any();
  }
  view! { <pixel::PixelEmePage /> }.into_any()
}
