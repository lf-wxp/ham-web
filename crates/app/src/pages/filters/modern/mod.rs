//! 滤波器与双工器（现代风）：按设计板 `pg_filters` 落成 S9「滤波台」（FILTER BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 3 组派生计数 `6 器件 · 4 条选型 · 22 段文字` /
//! 副标题 / 导语 / 三步读法索引 + 360px 六格响应矩阵）→ 4 项读数 → 01 器件类型（说明 +
//! 图例 + A 频率门 3 / B 专用 3 六张曲线卡）→ 02 选用要点（4 / 6 覆盖条 + 四张场景卡）。
//! 页头、读数与 01 器件类型在首屏同步挂载；02 选用要点在首屏以下包 `Deferred`
//! 让出首帧（占位见 `docs/engineering/performance.md` §2）。
//!
//! 数据口径：6 种器件（3 字段）与 4 条要点来自 `ham_web_core::filters`；分组、曲线形状键、
//! 短名、读法、摘词、场景与覆盖读数都由 core 的呈现元数据与派生函数给出，不改写原文。
//! 曲线只画通与阻的相对位置，不标频率、带宽、衰减或元件值。中文原文经 `kt_tracked` 走
//! 知识库词典；页面没有筛选 / 搜索 / 存储 / 请求，也没有页内按钮；页尾「自测 3 题」与
//! 「相关主题」由路由外壳追加，设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板、
//! 页头签名徽标与页尾说明不进产品页。

mod atlas_panel;
mod coverage_bar;
mod curve;
mod head;
mod labels;
mod matrix;
mod matrix_cell;
mod page;
mod readouts;
mod select_card;
mod selection_panel;
#[cfg(test)]
mod tests;
mod type_card;
mod type_group;

pub(crate) use page::ModernFiltersPage;

use crate::kit_modern::instrument_parts::ReadPathItem;

/// 三步读法索引：看曲线 → 对原文 → 按场景选。
pub(super) const READPATH: [ReadPathItem; 3] = [
  ("A", "knowledge.flt-readpath-curve", "blue"),
  ("B", "knowledge.flt-readpath-source", "gold"),
  ("C", "knowledge.pt-readpath-select", "green"),
];

/// 4 项读数色序：蓝（器件类型）/ 绿（选用要点）/ 金（原文）/ 紫（自测与相关）。
pub(super) const READOUT_TONES: [&str; 4] = ["blue", "green", "gold", "violet"];
