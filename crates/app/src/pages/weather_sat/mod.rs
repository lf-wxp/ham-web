//! 气象卫星接收速查。
//!
//! 两套皮肤各一份视图：现代风按设计板 `pg_weather_sat` 落成 S9「过境台」
//! （`modern/`：页头过境窗 + 两频段索引 → APT 解码台 → 5 步过境序列 →
//! 137 MHz / 1.7 GHz 卫星架 + 频点尺 → 术语 / 接收条件）；像素风保留旧版
//! 「页头 + APT 解码横幅 + 5 步清单 + 6 行卫星表 + 4 概念网格 + 4 条要点」
//! （`pixel.rs`）。
//! 数据口径两套共用 `ham_web_core::weather_sat::{WEATHER_SATS, WEATHER_CONCEPTS, WEATHER_TIPS, APT_GUIDE}`
//! 及其派生元数据：静态编译期常量，不写 URL / 存档 / 网络。

mod modern;
mod pixel;

use leptos::prelude::*;

use crate::util::set_title;

/// 气象卫星接收页。
#[component]
pub fn WeatherSatPage() -> impl IntoView {
  set_title("shell.weather-satellites");
  // 两套皮肤都渲染 `crates/core` 的中文原文（`kt_tracked`），译文词典要自己挂一次拉取。
  crate::data::use_knowledge_i18n();
  if crate::kit::is_modern_at_mount() {
    return view! { <modern::ModernWeatherSatPage /> }.into_any();
  }
  view! { <pixel::PixelWeatherSatPage /> }.into_any()
}
