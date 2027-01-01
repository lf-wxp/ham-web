//! 无线电测向 ARDF（现代风）：按设计板 `pg_ardf` 落成 S9「方位台」（BEARING DESK）。
//!
//! 版式：页头（眉标 `REFERENCE / DIRECTION FINDING` / 标题 `无线电测向 ARDF` + 猎狐后缀 +
//! 3 组派生计数 + 副标题 + 范围说明与 3 个分工链接 + 300px 方位盘）→ 01 测向链路
//! （ARDF 定义条 + 隐蔽电台 / 测向天线 / 测向原理三节点 + 输出轴）→ 02 竞赛频段
//! （2m / 80m 两张频段牌）→（首帧后）03 交汇定位（方位账本 + 结果台 + 几何示意）。
//! 页头、01 与 02 在首屏同步挂载；03 在首屏以下包一层 `Deferred` 让出首帧（占位见
//! `docs/engineering/performance.md` §2）。
//!
//! 数据口径：4 条概念与 2 个频段原文来自 `ham_web_core::ardf`（中文经 `kt_tracked` 走
//! 知识库词典），信号链编号 / 英文微标签 / 摘词 / 频段读数与状态词是呈现派生；
//! 交汇解算、逐字段校验与几何示意来自 `ham_web_core::{df_fix, df_plot}`。输入只在本页
//! 内存，不写 URL、不落盘、不发请求。设计板专用的结果状态卡 / 版式状态 / 数据契约 /
//! 族级参考 / 页尾位置面板、页头签名徽标与设计期脚注不进产品页；页尾自测 3 题与
//! 相关主题 3 条仍由路由外壳追加。

mod band_card;
mod band_loop;
mod bands_panel;
mod chain_glyph;
mod chain_lead;
mod chain_node;
mod chain_out;
mod chain_panel;
mod dial;
mod dial_svg;
mod fix_panel;
mod head;
mod labels;
mod ledger_cell;
mod ledger_row;
mod page;
mod plot_svg;
mod readguide;
mod result_panel;

#[cfg(test)]
mod tests;

pub(crate) use page::ModernArdfPage;
