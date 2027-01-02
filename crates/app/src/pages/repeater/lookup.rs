//! 中继台查询的共享状态与动作：查询请求、本地筛选、CHIRP 导出与导出行模型只写一份。
//!
//! 两套皮肤各有自己的视图（像素风 `pixel_lookup.rs`、现代风 `modern/lookup_*`），
//! 但请求地址、失败 / 加载态、筛选匹配、导出选项与文件名都走这里；
//! 纯逻辑（匹配、文件名、上限）在 `ham_web_core::repeater`，带单元测试。
//! 筛选同时提供实时（`filtered` / `export`，像素风用）与按显式筛选词（`filtered_with` /
//! `filtered_count_with` / `export_with`，现代风的防抖副本用）两组入口；计数不克隆行。

use std::sync::Arc;

use ham_web_core::chirp_csv::{self, ExportOptions, RepeaterRow, SkipCounts};
use ham_web_core::repeater;
use leptos::prelude::*;
use leptos::task::spawn_local;

use super::horizon::HorizonTarget;
use crate::data;
use crate::i18n::t;

/// 一条中继台。
#[derive(serde::Deserialize, Clone, PartialEq)]
pub(super) struct Repeater {
  pub callsign: String,
  pub frequency_mhz: String,
  pub offset_mhz: String,
  pub pl: String,
  pub city: String,
  pub r#use: String,
  pub status: String,
  /// 数据源缺失时服务端补 0；旧的响应 / 测试桩里没有这两个字段，同样按 0 处理。
  #[serde(default)]
  pub lat: f64,
  #[serde(default)]
  pub lon: f64,
}

/// `/api/repeaters` 返回。
#[derive(serde::Deserialize, Clone)]
pub(super) struct RepeaterPayload {
  pub country: String,
  pub results: Vec<Repeater>,
}

/// 一次导出的结果摘要：导出几条、各原因跳过几条、文件名。
#[derive(Clone)]
pub(super) struct ExportSummary {
  pub exported: usize,
  pub skipped: SkipCounts,
  pub file: String,
}

/// 查询台筛出来的一行：带原始序号，供键控列表当稳定主键。
///
/// 行数据用 `Arc` 共享：逐帧补齐（`grow_cap_per_filter`）与 `<For>` 刷新只克隆引用，
/// 不整批复刻 8 个字段。
#[derive(Clone, PartialEq)]
pub(super) struct ResultRow {
  pub index: usize,
  pub repeater: Arc<Repeater>,
}

/// 中继台查询的响应式状态（两套皮肤共用）。
#[derive(Clone, Copy)]
pub(super) struct RepeaterLookupState {
  /// 国家 / 地区输入框（默认 `China`）。
  pub country: RwSignal<String>,
  /// 呼号 / 城市筛选词；有结果后才可用（由视图决定是否显示）。
  pub filter: RwSignal<String>,
  pub payload: RwSignal<Option<RepeaterPayload>>,
  pub loading: RwSignal<bool>,
  pub failed: RwSignal<bool>,
  pub only_bands: RwSignal<bool>,
  pub skip_off_air: RwSignal<bool>,
  pub summary: RwSignal<Option<ExportSummary>>,
  /// 选中画地平线的那一台；换国家 / 重新查询时清掉：旧结果里的那台已经不在表里了。
  pub horizon_target: RwSignal<Option<HorizonTarget>>,
}

impl RepeaterLookupState {
  pub(super) fn new() -> Self {
    Self {
      country: RwSignal::new("China".to_owned()),
      filter: RwSignal::new(String::new()),
      payload: RwSignal::new(None),
      loading: RwSignal::new(false),
      failed: RwSignal::new(false),
      only_bands: RwSignal::new(true),
      skip_off_air: RwSignal::new(true),
      summary: RwSignal::new(None),
      horizon_target: RwSignal::new(None),
    }
  }

  /// 发起一次查询：国家为空只弹提示；查询中忽略重复触发；成功后替换结果，
  /// 失败置 `failed`（视图优先显示固定文案）。查询中保留上一次结果。
  pub(super) fn run(&self) {
    if self.loading.get_untracked() {
      return;
    }
    let c = self.country.get().trim().to_owned();
    if c.is_empty() {
      crate::ui::push_error(t("common.enter-a-country-region"));
      return;
    }
    self.loading.set(true);
    self.failed.set(false);
    self.summary.set(None);
    self.horizon_target.set(None);
    let url = format!(
      "/api/repeaters?country={}",
      js_sys::encode_uri_component(&c)
    );
    let payload = self.payload;
    let failed = self.failed;
    let loading = self.loading;
    spawn_local(async move {
      match data::fetch_external_json::<RepeaterPayload>(&url).await {
        Ok(p) => payload.set(Some(p)),
        Err(_) => failed.set(true),
      }
      loading.set(false);
    });
  }

  /// 只显示计数的文案用：按给定筛选词数命中条数，不克隆行。
  /// 筛选词的防抖副本（现代风）读这里，避免每次击键整批复刻结果行。
  pub(super) fn filtered_count_with(&self, query: &str) -> Option<(String, usize)> {
    self.payload.with(|p| {
      p.as_ref().map(|p| {
        let count = p
          .results
          .iter()
          .filter(|r| repeater::matches_filter(&r.callsign, &r.city, query))
          .count();
        (p.country.clone(), count)
      })
    })
  }

  /// 本地筛选后的结果：国家名与当前这一批（包含匹配、不区分大小写）。
  ///
  /// 像素风与导出用实时 `filter`；现代风的重算走防抖副本，见 [`Self::filtered_with`]。
  pub(super) fn filtered(&self) -> Option<(String, Vec<Repeater>)> {
    self.filtered_with(&self.filter.get())
  }

  /// 按给定筛选词过滤当前结果：国家名与这一批（**不读** `filter` 信号，供防抖副本调用）。
  pub(super) fn filtered_with(&self, query: &str) -> Option<(String, Vec<Repeater>)> {
    self.payload.with(|p| {
      p.as_ref().map(|p| {
        let list: Vec<Repeater> = p
          .results
          .iter()
          .filter(|r| repeater::matches_filter(&r.callsign, &r.city, query))
          .cloned()
          .collect();
        (p.country.clone(), list)
      })
    })
  }

  /// 导出当前筛选出的中继台；一条都导不出来时不下载空文件，只给出原因。
  pub(super) fn export(&self) {
    self.export_with(&self.filter.get());
  }

  /// 按给定筛选词导出（现代风传防抖副本：导出的就是屏幕上这批结果）。
  pub(super) fn export_with(&self, query: &str) {
    let Some((c, list)) = self.filtered_with(query) else {
      return;
    };
    let rows: Vec<RepeaterRow<'_>> = list
      .iter()
      .map(|r| RepeaterRow {
        callsign: &r.callsign,
        frequency_mhz: &r.frequency_mhz,
        offset_mhz: &r.offset_mhz,
        pl: &r.pl,
        city: &r.city,
        status: &r.status,
      })
      .collect();
    let result = chirp_csv::export(
      &rows,
      ExportOptions {
        only_amateur_bands: self.only_bands.get_untracked(),
        skip_off_air: self.skip_off_air.get_untracked(),
      },
    );
    let file = format!("chirp-{}.csv", repeater::file_slug(&c));
    if result.exported > 0 {
      crate::util::download_text(&file, &result.csv, "text/csv;charset=utf-8");
    }
    self.summary.set(Some(ExportSummary {
      exported: result.exported,
      skipped: result.skipped,
      file,
    }));
  }
}
