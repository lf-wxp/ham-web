//! 现代风选机决策台的页面状态：类别 / 已选机型 / 用途预设 / 本地实测值，以及由它们
//! 派生的机型列表、预设、雷达序列与落库动作。
//!
//! 状态由 `ModernGearPage` 在组件体里建好并 `provide_context`；各面板 `use_state()`
//! 取用。与像素风完全共用同一个存储 key（`gear-measurements`）。

use std::collections::BTreeMap;

use ham_web_core::gear::{
  GEAR, GEAR_CATEGORIES, Gear, MAX_COMPARE, default_selection, in_category,
};
use ham_web_core::gear_score::{self, Preset};
use ham_web_core::gear_user::{UserField, UserMeasurements};
use leptos::prelude::*;

use super::GearSeries;
use super::radar_series;
use crate::pages::log::utc_today;

use super::super::shared::{MEASURE_KEY, draft_key, load_measurements};

/// 页面级状态（`Copy`，由页面根组件提供上下文）。
#[derive(Clone, Copy)]
pub(super) struct GearState {
  /// 当前类别（互斥）。
  pub category: RwSignal<String>,
  /// 当前类别下已选机型的 id（顺序即对比顺序 / 列序）。
  pub selected: RwSignal<Vec<String>>,
  /// 用途预设的短键。
  pub preset_key: RwSignal<String>,
  /// 用户实测值（只存 localStorage）。
  pub measurements: RwSignal<UserMeasurements>,
  /// 每个 (机型, 字段) 一个独立的草稿信号；取不到时退回 `no_draft`。
  pub drafts: StoredValue<BTreeMap<String, RwSignal<String>>>,
  pub no_draft: RwSignal<String>,
  /// 选中的机型（按对比顺序；都在当前类别里）。
  pub models: Memo<Vec<&'static Gear>>,
  /// 当前预设。
  pub preset: Memo<&'static Preset>,
  /// 雷达序列（每台一条实线 + 有实测时的同色虚线）。
  pub series: Memo<Vec<GearSeries>>,
}

impl GearState {
  /// 建好状态并放进上下文（在页面根组件体里调用）。
  pub(super) fn provide() -> Self {
    let category = RwSignal::new(GEAR_CATEGORIES[0].to_owned());
    let selected = RwSignal::new(default_selection_ids(GEAR_CATEGORIES[0]));
    let preset_key = RwSignal::new(gear_score::DEFAULT_PRESET.to_owned());
    let measurements = RwSignal::new(load_measurements());
    // 每个 (机型, 字段) 一个**独立**的草稿信号，承载「用户正在敲的原文」。
    //
    // 为什么必须有这一层：`NumberField` 的 `on_change` 挂在 `on:input` 上（每次按键都回调），
    // 落库又会通知订阅了 `measurements` 的区域重新渲染 —— 若输入框的值直接由存储派生，
    // 每敲一个字符都会被「存储里的格式化文本」覆盖：敲 `2` 立刻变成 `2.0`，接着敲 `2`
    // 就成了 `2.02`（实测过：想输 22 会存下 2.02）。草稿只由用户输入改动，存储不再回写。
    //
    // 每个字段一个信号而不是共用一个 map：共用一个 map 时，任意字段的输入都会让**所有**
    // 输入框重算 `value`，光标会被顶到末尾。
    //
    // **信号必须建在页面这一层**：录入区每次重建都会清理掉自己的 owner，在渲染闭包里建的
    // 信号会跟着被 dispose，下一次读就是「已释放的响应式值」panic（实测踩过）。`GEAR` ×
    // `UserField::ALL` 是有限的静态组合（几十个），一次建完最省事，初值取存储里的值。
    let drafts = {
      let stored = measurements.get_untracked();
      let map = GEAR
        .iter()
        .flat_map(|g| {
          let record = stored.get(g.id).cloned().unwrap_or_default();
          UserField::ALL.map(|f| (draft_key(g.id, f), RwSignal::new(f.text(&record))))
        })
        .collect::<BTreeMap<String, RwSignal<String>>>();
      StoredValue::new(map)
    };
    let no_draft = RwSignal::new(String::new());

    // 选中的机型按对比顺序排；`models` / `preset` / `series` 放 Memo（`t()` 只在 Memo
    // 里才会订阅语言包版本，切语言时图例文字才会跟着变）。
    let category_sig = category;
    let selected_sig = selected;
    let models = Memo::new(move |_| {
      let cat = category_sig.get();
      let pool = in_category(&cat);
      selected_sig
        .get()
        .iter()
        .filter_map(|id| pool.iter().copied().find(|g| g.id == id))
        .collect::<Vec<&'static Gear>>()
    });
    let preset_key_sig = preset_key;
    let preset = Memo::new(move |_| {
      gear_score::preset(&preset_key_sig.get()).unwrap_or(&gear_score::PRESETS[0])
    });
    let measurements_sig = measurements;
    let series = Memo::new(move |_| {
      radar_series(&models.get(), &preset.get().axes(), &measurements_sig.get())
    });

    let state = Self {
      category,
      selected,
      preset_key,
      measurements,
      drafts,
      no_draft,
      models,
      preset,
      series,
    };
    provide_context(state);
    state
  }

  /// 读取页面状态（在页面根组件提供上下文之后调用）。
  pub(super) fn use_state() -> Self {
    expect_context::<Self>()
  }

  /// 切换类别：选中集重置为当前类别前 3 台，预设不变。
  pub(super) fn switch_category(self, key: &str) {
    self.selected.set(default_selection_ids(key));
    self.category.set(key.to_owned());
  }

  /// 选 / 取消一台机型；最多同时对比 [`MAX_COMPARE`] 台，超出时给顶层提示。
  pub(super) fn toggle(self, id: &str) {
    let mut too_many = false;
    self.selected.update(|v| {
      if let Some(pos) = v.iter().position(|x| x == id) {
        v.remove(pos);
      } else if v.len() >= MAX_COMPARE {
        too_many = true;
      } else {
        v.push(id.to_owned());
      }
    });
    if too_many {
      let limit = MAX_COMPARE.to_string();
      crate::ui::push_error(crate::i18n::tf("knowledge.you-can-compare-at", &[&limit]));
    }
  }

  /// 切换用途预设（只改轴集与权重，不改选中集与本地实测）。
  pub(super) fn set_preset(self, key: &str) {
    self.preset_key.set(key.to_owned());
  }

  /// `(机型, 字段)` 的草稿信号。
  pub(super) fn draft(self, gear_id: &str, field: UserField) -> RwSignal<String> {
    self
      .drafts
      .with_value(|m| m.get(&draft_key(gear_id, field)).copied())
      .unwrap_or(self.no_draft)
  }

  /// 落库：只有「能采信的值」或「清空」才写存储。半截输入（`-`、`1.`）与越界的值只留在
  /// 草稿里 —— 这时候写进去，受控回显会把用户正在敲的文本抹掉（见 `provide` 的注释）。
  pub(super) fn commit_measure(self, gear_id: &str, field: UserField, raw: String) {
    let text = raw.trim();
    let value = if text.is_empty() {
      None
    } else {
      match text.parse::<f64>() {
        Ok(v) if field.accepts(v) => Some(v),
        _ => return,
      }
    };
    self.measurements.update(|ms| {
      ms.set_field(gear_id, field, value);
      ms.stamp(gear_id, &utc_today());
    });
    crate::util::storage::set_json(MEASURE_KEY, &self.measurements.get_untracked());
  }

  /// 清空一台机型的四项记录（存储与草稿一起清，否则输入框还显示着被清掉的值）。
  pub(super) fn clear_measure(self, gear_id: &str) {
    self.measurements.update(|ms| {
      for field in UserField::ALL {
        ms.set_field(gear_id, field, None);
      }
    });
    crate::util::storage::set_json(MEASURE_KEY, &self.measurements.get_untracked());
    self.drafts.update_value(|m| {
      for field in UserField::ALL {
        if let Some(sig) = m.get(&draft_key(gear_id, field)) {
          sig.set(String::new());
        }
      }
    });
  }
}

/// 默认选中的机型（core 的 id 列表 → 页面状态用的 `String`）。
fn default_selection_ids(category: &str) -> Vec<String> {
  default_selection(category)
    .into_iter()
    .map(str::to_owned)
    .collect()
}
