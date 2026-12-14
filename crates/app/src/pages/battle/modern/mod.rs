//! 现代风抗干扰页的仪器组件：战斗舞台面板、本关目标、结算预览。
//!
//! 版式来自设计板 `docs/design/modern/s9/src/pages/pg_battle.js` 的 7/5 双栏：
//! 左栏是「战斗舞台 + 题卡」，右栏是「本关目标 + 结算」。三块都与 `Run` 的同一份
//! 战斗状态同源，不新增读数。

mod objective_panel;
mod result_panel;
mod stage_panel;

pub(in crate::pages::battle) use objective_panel::BattleObjectivePanel;
pub(in crate::pages::battle) use result_panel::BattleResultPanel;
pub(in crate::pages::battle) use stage_panel::BattleStagePanel;
