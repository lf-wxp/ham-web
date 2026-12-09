//! 抗干扰舞台：本台与干扰信号、电量与干扰强度、连对与受击特效。
//!
//! 本文件是现代风的矢量怪物与血条，同时是舞台的**派发点**：像素风的两块屏幕（干扰频谱 + 电量格）
//! 在 `pixel_battle_stage.rs`（`docs/ui/decisions.md` §11.6）。

use ham_web_core::rig_panel::QrmKind;
use ham_web_core::rpg::{Battle, CRIT_COMBO, PLAYER_MAX_HP};
use leptos::prelude::*;

use crate::i18n::{t, tf};
use crate::ui::{BarMeter, ProgressTone};

use super::pixel_battle_stage::PixelBattleStage;
use super::run::{HitFx, HitKind};

/// 舞台。
///
/// 精灵放在「随 `hit.seq` 重建」的闭包里：每回合重新创建节点才能重放 CSS 动画；
/// 血条、名字这些要平滑过渡的东西放在闭包外，只更新数值。
#[component]
pub(super) fn BattleStage(
  #[prop(into)] battle: Signal<Battle>,
  #[prop(into)] enemy_name: Signal<String>,
  /// 现代风的矢量怪物。
  enemy_sprite: &'static str,
  /// 像素风的干扰形象。
  qrm: QrmKind,
  #[prop(into)] hit: Signal<HitFx>,
) -> impl IntoView {
  if !crate::kit::is_modern_at_mount() {
    return view! { <PixelBattleStage battle=battle enemy_name=enemy_name qrm=qrm hit=hit /> }
      .into_any();
  }
  let player_hp = Signal::derive(move || i64::from(battle.get().hp_percent()));
  let enemy_hp = Signal::derive(move || i64::from(battle.get().enemy_percent()));

  // 玩家侧：受击时抖动并飘 `-1`。
  let player = move || {
    let hurt = hit.get().kind == HitKind::Hurt;
    view! {
      <div class="relative">
        <div class=if hurt { "md-mon-hit" } else { "md-mon-idle" }>
          <crate::kit_modern::ModernMonster sprite="hero" size=84 />
        </div>
        {hurt
          .then(|| {
            view! {
              <span
                aria-hidden="true"
                class="md-damage-float md-label pointer-events-none absolute -top-2 right-0 text-hp-text"
              >
                "-1"
              </span>
            }
          })}
      </div>
    }
  };

  // 怪物侧：命中时闪白并飘出伤害；经验飘在上方，两行错开不重叠。
  let enemy = move || {
    let strike = match hit.get().kind {
      HitKind::Strike { damage, xp } => Some((damage, xp)),
      _ => None,
    };
    view! {
      <div class="relative">
        <div class=if strike.is_some() { "md-mon-hit" } else { "md-mon-idle" }>
          <crate::kit_modern::ModernMonster sprite=enemy_sprite size=84 />
        </div>
        {strike
          .map(|(damage, xp)| {
            view! {
              <span
                aria-hidden="true"
                class="md-damage-float md-label pointer-events-none absolute -top-2 left-0 text-hp-text"
              >
                {format!("-{damage}")}
              </span>
              <span
                aria-hidden="true"
                class="md-damage-float md-label pointer-events-none absolute -top-8 left-0 text-gold-text"
              >
                {format!("+{xp} XP")}
              </span>
            }
          })}
      </div>
    }
  };

  let combo = move || {
    let c = battle.get().combo;
    (c >= 2).then(|| {
      view! {
        <div class="md-combo">{tf("rpg.combo", &[&c.to_string()])}</div>
        {(c >= CRIT_COMBO).then(|| view! { <div class="md-combo-crit">{t("rpg.crit")}</div> })}
      }
    })
  };

  view! {
    <section class="md-battle-stage" aria-label=move || t("rpg.battle")>
      <div class="grid grid-cols-[1fr_auto_1fr] items-end gap-2 sm:gap-4">
        <div class="flex min-w-0 flex-col items-start gap-2">
          <div class="md-label">{move || t("rpg.you")}</div>
          {player}
          {move || {
            // 血条是连续轨道（`BarMeter`）而不是 40 格仪表条：舞台两翼在手机上只有百来像素宽，
            // 40 个定宽格子会糊成一团。>30% 是绿色（自己人的血），低血才转危险红。
            view! {
              <BarMeter
                value=Signal::derive(move || player_hp.get().clamp(0, 100) as f64)
                tone=Signal::derive(move || {
                  if player_hp.get() <= 30 {
                    ProgressTone::Danger
                  } else {
                    ProgressTone::Green
                  }
                })
                label=Signal::derive(move || t("rpg.you"))
                class="w-full"
              />
            }
          }}
          <div class="text-xs tabular-nums text-muted-foreground">
            {move || tf("rpg.hp-value", &[&battle.get().hp.to_string(), &PLAYER_MAX_HP.to_string()])}
          </div>
        </div>

        <div class="flex min-w-12 flex-col items-center gap-1 pb-16 text-center" aria-live="polite">
          <span class="md-vs" aria-hidden="true">"VS"</span>
          {combo}
        </div>

        <div class="flex min-w-0 flex-col items-end gap-2">
          <div class="md-label max-w-full truncate">{move || enemy_name.get()}</div>
          {enemy}
          {move || {
            // 敌人血条同理走连续轨道；敌人永远是危险红。
            view! {
              <BarMeter
                value=Signal::derive(move || enemy_hp.get().clamp(0, 100) as f64)
                tone=Signal::stored(ProgressTone::Danger)
                label=Signal::derive(move || t("rpg.enemy-hp"))
                class="w-full"
              />
            }
          }}
          <div class="text-xs tabular-nums text-muted-foreground">
            {move || {
              let b = battle.get();
              tf("rpg.enemy-hp", &[&b.enemy_hp.to_string(), &b.enemy_max.to_string()])
            }}
          </div>
        </div>
      </div>
    </section>
  }
  .into_any()
}
