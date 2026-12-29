//! `/gear` 两套皮肤共用的映射与本地存储读写：类别 / 预设 / 字段 / 轴的界面文案，
//! 以及「我的实测值」的存储 key 与草稿 key。
//!
//! `t()` 的字面量 key 必须写在**调用点**（静态扫描靠它认条目），所以这里集中一处、
//! 像素风与现代风都用它，免得两套皮肤各写一份迟早不一致。

use ham_web_core::gear_score::{Axis, Preset};
use ham_web_core::gear_user::{UserField, UserMeasurements};

use crate::i18n::t;

/// 用户实测值的存储 key（只存本地，不进任何导出）。
pub(super) const MEASURE_KEY: &str = "gear-measurements";

/// 读用户实测值。
pub(super) fn load_measurements() -> UserMeasurements {
  crate::util::storage::get_json(MEASURE_KEY).unwrap_or_default()
}

/// 录入项草稿的键：一台机器的一个字段一条。
pub(super) fn draft_key(gear_id: &str, field: UserField) -> String {
  format!("{gear_id}|{}", field.key)
}

/// 器材类别名（界面文案；数据里只留 key，名称归词典）。
pub(super) fn category_label(key: &str) -> String {
  match key {
    "hf" => t("knowledge.gear-category-hf"),
    "portable" => t("knowledge.gear-category-portable"),
    "handheld" => t("knowledge.gear-category-handheld"),
    "mobile" => t("knowledge.gear-category-mobile"),
    "sdr" => t("knowledge.gear-category-sdr"),
    _ => t("knowledge.gear-category-accessory"),
  }
}

/// 类别短名（只用于页头机型矩阵的窄列；完整类别名在选机台的类别卡里）。
///
/// `SDR` 与天气卫星页的范围说明同形，复用 `ws-scope-sdr`（中文释义全库唯一，不另造同义条目）。
pub(super) fn category_short(key: &str) -> String {
  match key {
    "hf" => t("knowledge.gear-short-hf"),
    "portable" => t("knowledge.gear-short-portable"),
    "handheld" => t("knowledge.gear-short-handheld"),
    "mobile" => t("knowledge.gear-short-mobile"),
    "sdr" => t("knowledge.ws-scope-sdr"),
    _ => t("knowledge.gear-short-accessory"),
  }
}

/// 类别色相（呈现派生：只染左轨 / 圆点，不写进数据）。
pub(super) fn category_tone(key: &str) -> &'static str {
  match key {
    "hf" => "accent",
    "portable" => "green",
    "handheld" => "blue",
    "mobile" => "gold",
    "sdr" => "violet",
    _ => "steel",
  }
}

/// 预设的界面名（字面量 key 写在调用点，静态扫描靠它认条目）。
pub(super) fn preset_label(preset: &Preset) -> String {
  match preset.key {
    "dx" => t("knowledge.preset-dx"),
    "contest" => t("knowledge.preset-contest"),
    "field" => t("knowledge.preset-field"),
    "satellite" => t("knowledge.preset-satellite"),
    _ => preset.key.to_owned(),
  }
}

/// 预设的一句话短注（这条用途先把哪项放前面）。
pub(super) fn preset_hint(preset: &Preset) -> String {
  match preset.key {
    "dx" => t("knowledge.gear-preset-dx-hint"),
    "contest" => t("knowledge.gear-preset-contest-hint"),
    "field" => t("knowledge.gear-preset-field-hint"),
    _ => t("knowledge.gear-preset-satellite-hint"),
  }
}

/// 录入项的界面名（字面量 key 写在调用点，静态扫描靠它认条目）。
pub(super) fn field_label(field: UserField) -> String {
  match field.key {
    "current" => t("knowledge.measure-current"),
    // 与对比表那一行共用一条文案（中文释义全库唯一）。
    "noise-floor" => t("knowledge.rx-noise-floor"),
    "rmdr" => t("knowledge.measure-rmdr"),
    _ => t("knowledge.measure-phase-noise"),
  }
}

/// 台账窄列里的字段短名（完整名称留在标签的无障碍名与测量条件里）。
///
/// 「工作电流」「噪声底」与既有词条同形（复用同一 key，不另造同义条目）。
pub(super) fn field_short(field: UserField) -> String {
  match field.key {
    "current" => t("knowledge.measure-current"),
    "noise-floor" => t("knowledge.axis-noise-floor"),
    "rmdr" => t("knowledge.gear-field-rmdr"),
    _ => t("knowledge.gear-field-phase"),
  }
}

/// 这一项「怎么量」（测量条件，写在台账下方）。
pub(super) fn field_hint(field: UserField) -> String {
  match field.key {
    "current" => t("knowledge.measure-current-how"),
    "noise-floor" => t("knowledge.measure-noise-floor-how"),
    "rmdr" => t("knowledge.measure-rmdr-how"),
    _ => t("knowledge.measure-phase-noise-how"),
  }
}

/// 轴名（完整名称，用于权重条与无障碍文案）。
pub(super) fn axis_label(axis: Axis) -> String {
  match axis {
    Axis::ImdNarrow => t("knowledge.axis-imd-narrow"),
    Axis::ImdWide => t("knowledge.axis-imd-wide"),
    Axis::NoiseFloor => t("knowledge.axis-noise-floor"),
    // 「功率」「模式数」这两个词词典里已经有了（`contest.power` / `radio.modes`）：
    // 中文释义全库唯一，同义的 key 只能复用一个，不能各造一份。
    Axis::Power => t("contest.power"),
    Axis::TopBand => t("knowledge.axis-top-band"),
    Axis::Modes => t("radio.modes"),
  }
}

/// 轴名短称（用于「缺：…」列表；噪声底 / 功率 / 频段上限 / 模式数复用同义词条）。
pub(super) fn axis_short(axis: Axis) -> String {
  match axis {
    Axis::ImdNarrow => t("knowledge.gear-axis-short-narrow"),
    Axis::ImdWide => t("knowledge.gear-axis-short-wide"),
    _ => axis_label(axis),
  }
}
