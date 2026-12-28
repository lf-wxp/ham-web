//! 测量仪表（现代风）：按设计板 `pg_meters` 落成 S9「仪表台」（INSTRUMENT BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 4 组派生计数 `9 台仪表 · 17 项测量对象 ·
//! 3 族 · 27 段文字` / 副标题 / 导语 / 三步读法索引 / 范围说明 + 380px 仪表台）→
//! 4 项读数 → 01 台面（A 电与场 2 / B 功率与匹配 4 / C 波形与频谱 3，九张表面示意卡）→
//! 02 选表盘（三列 5 / 7 / 5 共 17 项「量 → 表」）。
//! 页头、读数与 01 台面在首屏同步挂载；02 选表盘在首屏以下，包 `Deferred` 让出首帧
//! （占位见 `docs/engineering/performance.md` §2）。
//!
//! 数据口径：9 行 × 3 字段来自 `ham_web_core::meters::METERS`（中文原文经 `kt_tracked`
//! 走知识库词典）；三族、9 台元数据、17 项拆分与短名都由 `METER_FAMILIES` / `METER_META`
//! 与派生函数给出，不改写原文。九张表面只画控件布局，不标量程与读数。页面没有筛选 /
//! 搜索 / 存储 / 请求，也没有页内按钮；页尾「自测 3 题」与「相关主题」由路由外壳追加，
//! 设计板专用的状态 / 版式 / 数据契约 / 改版 / 族级参考面板、页头签名徽标与 03 页尾说明
//! 不进产品页。

mod bay;
mod bench_panel;
mod face;
mod head;
mod labels;
mod page;
mod rack;
mod rack_bay;
mod rack_slot;
mod readouts;
mod selector_column;
mod selector_panel;
#[cfg(test)]
mod tests;
mod unit_card;

pub(crate) use page::ModernMetersPage;

use crate::kit_modern::instrument_parts::ReadPathItem;

/// 三步读法索引：认族 → 找表 → 反查。
pub(super) const READPATH: [ReadPathItem; 3] = [
  ("A", "knowledge.mtr-readpath-family", "blue"),
  ("B", "knowledge.mtr-readpath-find", "gold"),
  ("C", "knowledge.mtr-readpath-select", "green"),
];

/// 4 项读数色序：蓝（仪表）/ 金（测量对象）/ 绿（台面分区）/ 紫（原文）。
pub(super) const READOUT_TONES: [&str; 4] = ["blue", "gold", "green", "violet"];
