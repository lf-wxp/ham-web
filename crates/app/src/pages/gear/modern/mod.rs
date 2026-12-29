//! 设备评测与选购（现代风）：按设计板 `pg_gear` 落成 S9「选机决策台」
//! （RIG DECISION DESK）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 5 组派生计数 / 副标题 / 三类数据口径 /
//! 四步读法 / 范围说明 + 380px 机型矩阵）→ 4 项读数 → 01 按用途推荐（八张用途卡）→
//! 02 选机台（A 类别 → B 机型 + 对比顺序托盘 → C 用途权重条）→ 03 对比台
//! （六轴雷达 + 加权得分 + 三组参数对比表）→ 04 实测台（四列本地实测台账 + 测量条件）→
//! 05 选购要点。
//!
//! 页头、读数与 01 在首屏同步挂载；02–05 在首屏以下，各自包 `Deferred` 让出首帧
//! （占位见 `docs/engineering/performance.md` §2）。23 台器材、8 条推荐、6 条要点与
//! 8 台接收机实测来自 `ham_web_core::{gear, gear_rx}`；加权得分与雷达由 `gear_score`
//! 现场计算（缺轴跳过，依据不足不给分）；用户实测值只写本机 `gear-measurements`。
//! 设计板专用的状态 / 版式 / 数据契约 / 改版 / 族级参考面板、页头签名徽标与页尾说明
//! 不进产品页；页尾「相关主题」由路由外壳追加，页面只画选购要点。

mod after_panel;
mod category_card;
mod compare_panel;
mod compare_table;
mod compare_tray;
mod head;
mod labels;
mod ledger_field;
mod ledger_row;
mod matrix;
mod matrix_row;
mod measure_conditions;
mod measure_panel;
mod model_tile;
mod page;
mod pick_card;
mod picks_panel;
mod preset_card;
mod radar_card;
mod radar_legend;
mod radar_svg;
mod readouts;
mod score_card;
mod score_row;
mod select_panel;
mod state;
#[cfg(test)]
mod tests;
mod weight_bars;

pub(crate) use page::ModernGearPage;

use ham_web_core::gear::Gear;
use ham_web_core::gear_score::{Axis, radar_traces};
use ham_web_core::gear_user::UserMeasurements;

use crate::kit_modern::instrument_parts::ReadPathItem;

/// 四步读法：01 用途 → 02 选机 → 03 对比 → 04 实测。编号色统一行动色（与设计板一致）。
pub(super) const READPATH: [ReadPathItem; 4] = [
  ("01", "knowledge.gear-readpath-picks", "accent"),
  ("02", "knowledge.gear-readpath-select", "accent"),
  ("03", "knowledge.gear-readpath-compare", "accent"),
  ("04", "knowledge.gear-readpath-measure", "accent"),
];

/// 4 项读数色序：行动橙（机型）/ 蓝（推荐）/ 绿（实测）/ 金（并排）。
pub(super) const READOUT_TONES: [&str; 4] = ["accent", "blue", "green", "gold"];

/// 品牌 + 型号（列表、图例、无障碍名通用）。
pub(super) fn full_name(gear: &Gear) -> String {
  format!("{} {}", gear.brand, gear.model)
}

/// 用途卡编号：`P1`–`P8`（照 core 行序，只作定位）。
pub(super) fn pick_no(index: usize) -> String {
  format!("P{}", index + 1)
}

/// 雷达图上的一条序列（一台机型：原表 / 库一条实线，用户实测一条同色虚线）。
#[derive(Debug, Clone, PartialEq)]
pub(super) struct GearSeries {
  /// 图例文字。
  pub label: String,
  /// 系列色下标（对比顺序 `0..4`，对应 `data-series`）。
  pub color: usize,
  /// 各轴的归一化半径（顺序与传入的轴一致；`0` 表示该轴无数据，画在圆心）。
  pub values: Vec<f64>,
  /// 虚线 = 用户自己测的值。
  pub dashed: bool,
}

/// 页面雷达序列：每台一条实线（原表 / 库里的值）；自己测过的机器再多一条同色虚线。
/// 「哪些机器画虚线」的规则在核心（[`radar_traces`]），这里只把所属机型拼成图例文字。
pub(super) fn radar_series(
  models: &[&Gear],
  axes: &[Axis],
  ms: &UserMeasurements,
) -> Vec<GearSeries> {
  radar_traces(models, axes, ms)
    .into_iter()
    .map(|trace| {
      let label = full_name(models[trace.index]);
      GearSeries {
        label: if trace.dashed {
          crate::i18n::tf("knowledge.your-measurement", &[&label])
        } else {
          label
        },
        color: trace.index,
        values: trace.values,
        dashed: trace.dashed,
      }
    })
    .collect()
}
