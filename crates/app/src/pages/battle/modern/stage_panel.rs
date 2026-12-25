//! 战斗舞台面板（设计板「战斗舞台 / QRM-042」）：面板头 + 舞台演出。
//!
//! 舞台本身仍是 [`BattleStage`]（玩家 / 干扰的矢量形象与两侧电量条）；
//! 这里只把它收进仪器面板，面板头给出「回合 N / M · 信号格 X / 3」。
//! 现代风不再让舞台自带一圈描边 —— 外层面板已经负责那层边界。

use ham_web_core::rig_panel::QrmKind;
use ham_web_core::rpg::Battle;
use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::ModernPanel;

use super::super::battle_stage::BattleStage;
use super::super::run::HitFx;

/// 战斗舞台面板。
#[component]
pub(in crate::pages::battle) fn BattleStagePanel(
  #[prop(into)] battle: Signal<Battle>,
  #[prop(into)] enemy_name: Signal<String>,
  enemy_sprite: &'static str,
  qrm: QrmKind,
  #[prop(into)] hit: Signal<HitFx>,
  /// 面板头的小字：回合与信号格（`回合 3 / 10 · 信号格 — / 3`）。
  #[prop(into)]
  meta: Signal<String>,
) -> impl IntoView {
  view! {
    <ModernPanel
      class="md-battle-panel"
      flush=true
      title=Signal::derive(|| t("rpg.battle-stage"))
      meta=meta
    >
      <BattleStage
        battle=battle
        enemy_name=enemy_name
        enemy_sprite=enemy_sprite
        qrm=qrm
        hit=hit
      />
    </ModernPanel>
  }
}
