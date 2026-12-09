//! 现代风 NEC 工作台：页头 + 吸顶求解条 + 建模 / 结果 / 环境三栏 + 分析 + 存档。
//!
//! 页面只负责**排版与分区**：状态与动作全部来自 [`NecWorkbench`]（[`super::super::nec_page`]
//! 里的页面状态），各面板仍是 `pages::nec` 下那批组件（现代分支），
//! 两套皮肤共用同一份求解、存储与导入导出逻辑。

mod labels;
mod page;
mod param_field;
mod preset_panel;
mod result_panels;
mod status_bar;

pub(in crate::pages::nec) use page::ModernNecPage;
pub(in crate::pages::nec) use param_field::ParamField;
