//! 测量实验室（现代风）：按设计板 `pg_measurement_lab` 落成 S9「误差实验台」（ERROR BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 4 组派生计数 `2 台演示 · 4 件校准 · 5 条陷阱 ·
//! 18 段文字` / 副标题 / 导语 / 三步读法索引 / 范围说明 + 380px 实验台）→ 4 项读数 →
//! 01 馈线台（损耗尺 + 读数对 + 三档刻度注记 + 掩盖曲线屏 + 方向性下限尺）→
//! 02 校准台（S-O-L-T 轨道 + 标准件卡 + 整段说明 + 4 格进度 + 下一步）→
//! 03 陷阱手册（5 行：编号 + 分类词 + 症状 + 机理）。
//! 页头、读数与 01 馈线台在首屏同步挂载；02 校准台与 03 陷阱手册在首屏以下，各自包
//! `Deferred` 让出首帧（占位见 `docs/engineering/performance.md` §2）。
//!
//! 数据口径：4 步 SOLT 与 5 条陷阱来自 `ham_web_core::meters::{SOLT_STEPS, SWR_PITFALLS}`；
//! 字母 / 连接件字形 / 读法键、陷阱分类词与色相、损耗范围与读数常量都由 core 的
//! `SOLT_STEP_META` / `SWR_PITFALL_META` 与派生函数给出；中文原文经 `kt_tracked` 走
//! 知识库词典；掩盖曲线按 `swr_at_antenna` 现场采样；页头实验台几何由
//! `ham_web_core::page_head_svg::mlab_bench_geometry` 按宽度重绘。页面没有筛选 / 搜索 /
//! 存储 / 请求；路由外壳不追加自测与相关主题，设计板专用的状态 / 版式 / 数据契约 /
//! 族级参考面板、页头签名徽标与 04 页尾缺席说明不进产品页。

mod bench;
mod bench_svg;
mod floor_scale;
mod head;
mod labels;
mod mask_chart;
mod mask_control;
mod mask_panel;
mod mask_screen;
mod page;
mod readouts;
mod solt_glyph;
mod solt_panel;
mod solt_standard;
#[cfg(test)]
mod tests;
mod trap_row;
mod traps_panel;

pub(crate) use page::ModernMeasurementLabPage;

use crate::kit_modern::instrument_parts::ReadPathItem;

/// 三步读法索引：调损耗 → 走校准 → 查陷阱。
pub(super) const READPATH: [ReadPathItem; 3] = [
  ("01", "knowledge.mlab-readpath-loss", "blue"),
  ("02", "knowledge.mlab-readpath-cal", "gold"),
  ("03", "knowledge.mlab-readpath-traps", "accent"),
];

/// 4 项读数色序：蓝（交互演示）/ 金（校准标准件）/ 行动橙（读数陷阱）/ 紫（知识库正文）。
pub(super) const READOUT_TONES: [&str; 4] = ["blue", "gold", "accent", "violet"];
