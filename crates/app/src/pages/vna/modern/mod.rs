//! VNA 矢量网络分析仪（现代风）：按设计板 `pg_vna` 落成 S9「扫频台」（SWEEP BENCH）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 4 组派生计数 `5 概念 · 5 流程 · 5 对象 ·
//! 35 段文字` / 副标题 / 导语 / 四步读法索引 / 带竖线与 `SCOPE` 标签的范围说明 + 360px
//! 双端口测试台）→ 4 项读数 → 01 参数屏（扫频屏 + VNA / S11 / S21 卡 + 回波损耗条）→
//! 02 校准门（校准定义 + 流程 01 + SOLT 四件套 + 三条复校触发）→ 03 测量四法（2×2 卡 +
//! 四张关系小图）→ 04 对象册（5 行：对象字形 + 通道 chip + 意义）。
//! 页头、读数与 01 参数屏在首屏同步挂载，02 / 03 / 04 各包 `Deferred` 让出首帧
//! （占位见 `docs/engineering/performance.md` §2）。
//!
//! 数据口径：5 条概念、5 步流程与 5 行对象来自 `ham_web_core::vna`；每条的气泡短键、通道标签、
//! 读法键、SOLT 四件套与复校触发由 core 元数据派生，不补频率、插损、阻抗、回波损耗读数、
//! 标准件型号或匹配计算。中文原文经 `kt_tracked` 走知识库词典；页头双端口台几何由
//! `ham_web_core::page_head_svg::vna_bench_geometry` 按宽度重绘。页面没有筛选 / 搜索 / 存储 /
//! 请求；路由外壳不追加自测与相关主题，设计板专用的版式状态 / 数据契约 / 族级参考面板、
//! 页头签名徽标与 05 页尾缺席说明不进产品页。

mod bench;
mod bench_svg;
mod cal_gate;
mod cal_panel;
mod cal_step_card;
mod concept_card;
mod dut_glyph;
mod dut_row;
mod duts_panel;
mod head;
mod labels;
mod page;
mod param_panel;
mod proc_panel;
mod readouts;
mod return_loss;
mod step_card;
mod step_fig;
mod sweep_screen;
mod sweep_svg;
#[cfg(test)]
mod tests;

pub(crate) use page::ModernVnaPage;

use crate::kit_modern::instrument_parts::ReadPathItem;

/// 四步读法索引：认参数 → 先校准 → 按对象测 → 读结果（`先校准` 复用天线分析仪要点词条）。
pub(super) const READPATH: [ReadPathItem; 4] = [
  ("01", "knowledge.vna-readpath-params", "accent"),
  ("02", "knowledge.anz-tip-cal", "gold"),
  ("03", "knowledge.vna-readpath-steps", "green"),
  ("04", "knowledge.vna-readpath-read", "violet"),
];

/// 4 项读数色序：蓝（S 参数）/ 金（校准件）/ 绿（测量流程）/ 紫（测量对象）。
pub(super) const READOUT_TONES: [&str; 4] = ["blue", "gold", "green", "violet"];
