//! 通联日志的现代风实现（设计板 `docs/design/modern/s9/src/pages/log.js`）。
//!
//! 版式按设计板的顺序落地：页头 + 工具条 → 概览 → QSO 记录 → 本台 / QSL / 体检
//! → 录入表单 → 分布 / 野外激活 → 奖状 → 实体 / 待回卡 → 网格地图 → 字段口径。
//! 数据全部来自 `LogStore`（日志、台站档案、派生统计）与 `ham-web-core` 的现算结果，
//! 页面上不出现示意读数；logbook 为空时各面板给空态。
//!
//! 像素风的实现仍是 `pages/log` 下那几个共享面板。两套皮肤共享与外观无关的正文与文案
//! （体检、DXCC 申请表正文、QSL 徽标文案、筛选状态），DOM 各一份。

mod activation_panel;
mod awards_panel;
mod callsign_hint;
mod distribution_panel;
mod entities_panel;
mod entry_panel;
mod grid_panel;
mod health_panel;
mod overview_panel;
mod page;
mod pending_panel;
mod qsl_panel;
mod qsl_tag;
mod qso_panel;
mod station_panel;

pub(super) use page::ModernLogPage;
