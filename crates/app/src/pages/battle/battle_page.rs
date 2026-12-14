//! 抗干扰：一场战斗 = 一局关卡（`?stage=`）或一队复仇的干扰（`?mode=revenge`）。
//!
//! 现代风按设计板 `docs/design/modern/s9/src/pages/pg_battle.js` 排成 7/5 双栏：
//! 页头（分类 / 题库类别徽标）→ 左栏「战斗舞台」面板 + 题卡 + 反馈 + 操作条，
//! 右栏「本关目标」（回合 / 连对 / 信号格）+「结算」预览；战斗结束后舞台与结算
//! 面板上下排开。像素风仍是原来的单列大按钮版式，两套皮肤共用同一份 `Run` 状态。
//!
//! 数据全部来自本局作答与本地存档：回合 / 连对由 `Run` 派生，信号格只在分出胜负后
//! 按 `rpg::stars_of` 计算（未分胜负显示 `—`）。

use ham_web_core::explanation_index::{ExplanationIndex, banks_for};
use ham_web_core::rpg::{MAX_STARS_PER_STAGE, Outcome, stars_of};
use leptos::prelude::*;
use leptos::task::spawn_local;
use leptos_router::hooks::use_query_map;
use leptos_router::params::ParamsMap;

use crate::components::common::ExplanationCard;
use crate::components::common::PageContainer;
use crate::components::question_card::QuestionCard;
use crate::data;
use crate::i18n::{t, tf, tp};
use crate::kit_modern::ModernPageHead;
use crate::pages::{bank_href, use_bank_query, use_no_site_footer};
use crate::shortcuts::{DigitDetail, Shortcuts, digit_answer, use_question_shortcuts};
use crate::ui::{Badge, BadgeTone, Button, ButtonLink, Size, Variant};
use crate::util::set_title;

use super::battle_actions::BattleActions;
use super::battle_feedback::BattleFeedback;
use super::battle_result::{BattleResult, Settlement};
use super::battle_stage::BattleStage;
use super::deck::{self, DeckError, Enemy, Meta, Mode};
use super::modern::{BattleObjectivePanel, BattleResultPanel, BattleStagePanel};
use super::run::Run;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Phase {
  Loading,
  Failed(DeckError),
  Fighting,
  Done,
}

/// 从查询串解析玩法：`?stage=<分类 key>` 闯关，`?mode=revenge[&key=][&topic=]` 复仇。
fn parse_mode(q: &ParamsMap) -> Option<Mode> {
  let non_empty = |name: &str| q.get(name).filter(|s| !s.is_empty());
  if let Some(key) = non_empty("stage") {
    return Some(Mode::Stage { key });
  }
  (q.get("mode").as_deref() == Some("revenge")).then(|| Mode::Revenge {
    key: non_empty("key"),
    topic: non_empty("topic"),
  })
}

/// 回合战：答对出拳、答错挨打。
#[component]
pub fn BattlePage() -> impl IntoView {
  set_title("rpg.battle");
  // 分类名是 `crates/core` 的中文原文：直接以英文 / 西语打开对战页时，要靠知识库词典翻译。
  crate::data::use_knowledge_i18n();
  use_no_site_footer();
  crate::kit_modern::use_page_mode("quiz");
  let modern = crate::kit::is_modern_at_mount();
  let (version, bank) = use_bank_query();
  let query = use_query_map();
  let mode = Memo::new(move |_| query.with(parse_mode));

  let run = Run::new();
  let phase = RwSignal::new(Phase::Loading);
  let meta = RwSignal::new(None::<Meta>);
  let settlement = RwSignal::new(None::<Settlement>);
  // 题库当前版本的解析索引（只有复仇战会填，见加载 Effect）。
  let fresh = RwSignal::new(ExplanationIndex::default());
  // 「再战一次」递增它，让下面的加载 Effect 重跑并重新抽题。
  let attempt = RwSignal::new(0u32);
  let generation = StoredValue::new(0u32);

  Effect::new(move |_| {
    let (m, b, v) = (mode.get(), bank.get(), version.get());
    attempt.track();
    generation.update_value(|g| *g += 1);
    let current = generation.get_value();
    settlement.set(None);
    let Some(m) = m else {
      phase.set(Phase::Failed(DeckError::NoTarget));
      return;
    };
    phase.set(Phase::Loading);
    spawn_local(async move {
      let result = deck::build(&m, v.as_deref(), b).await;
      // 加载期间用户可能已换了目标或又点了一次重试：只认最新一次。
      if generation.try_get_value() != Some(current) {
        return;
      }
      match result {
        Ok(d) => {
          let crit = d.meta.stage_id.is_some();
          // 复仇队的题目取自错题快照，快照里的解析是答错当时的版本：后台拉一份题库现在的，
          // 答错弹出解析时读它。不挡开局 —— 索引没到、题库加载失败都只是沿用快照。
          // 闯关的题目直接来自题库，用不着。
          if !crit {
            data::spawn_explanation_index(banks_for(d.questions.iter().map(|q| q.id_str())), fresh);
          }
          meta.set(Some(d.meta));
          // 复仇队不开暴击：每只怪物都要出场一次，暴击会让血条提前打空。
          run.start(d.questions, crit);
          phase.set(Phase::Fighting);
        }
        Err(e) => phase.set(Phase::Failed(e)),
      }
    });
  });

  // 结算：写星级、对比等级。星级只在通关且刷新纪录时落盘，败北不记任何东西。
  let finish = Callback::new(move |()| {
    let battle = run.battle.get_untracked();
    let victory = battle.outcome() == Outcome::Victory;
    let m = meta.get_untracked();
    let stage = m.as_ref().and_then(|m| m.stage_id.clone());
    let revenge = stage.is_none();
    let stars = (!revenge).then(|| stars_of(&battle));
    let new_record = match (&stage, stars) {
      (Some(id), Some(s)) if victory && s > 0 => crate::rpg::record_stage(id, s),
      _ => false,
    };
    let before = run.before.get_untracked().map_or(1, |p| p.level.level);
    let after = crate::rpg::load_profile().level.level;
    settlement.set(Some(Settlement {
      victory,
      stars,
      new_record,
      xp: run.xp.get_untracked(),
      best_combo: battle.best_combo,
      correct: battle.correct,
      wrong: battle.wrong,
      defeated: run.defeated.get_untracked(),
      levels: (before, after.max(before)),
      next: m.and_then(|m| m.next),
      revenge,
    }));
    phase.set(Phase::Done);
  });
  let on_attack = Callback::new(move |()| run.attack());
  let on_continue = Callback::new(move |()| {
    if run.advance() {
      finish.run(());
    }
  });
  let on_retry = Callback::new(move |()| attempt.update(|n| *n += 1));

  use_question_shortcuts(Shortcuts {
    on_prev: Callback::new(|()| {}),
    on_next: Callback::new(move |()| {
      if phase.get_untracked() == Phase::Fighting {
        on_continue.run(());
      }
    }),
    on_digit: Callback::new(move |(n, d): (usize, DigitDetail)| {
      if phase.get_untracked() != Phase::Fighting || run.feedback.with_untracked(Option::is_some) {
        return;
      }
      let Some(q) = run.current_untracked() else {
        return;
      };
      let keys: Vec<String> = q.options.iter().map(|o| o.key.clone()).collect();
      if let Some(next) = digit_answer(
        &keys,
        q.is_multiple(),
        &run.answer.get_untracked(),
        n,
        d.strict,
      ) {
        run.answer.set(next);
      }
    }),
    // 复用「Enter」这个入口：出招，或在反馈出来后继续。
    enter_search: Some((
      Signal::derive(move || phase.get() == Phase::Fighting),
      Callback::new(move |()| {
        if run.feedback.with_untracked(Option::is_some) {
          on_continue.run(());
        } else {
          on_attack.run(());
        }
      }),
    )),
    on_help: None,
  });

  let enemy_name = Signal::derive(move || match meta.with(|m| m.as_ref().map(|m| m.enemy)) {
    Some(Enemy::Stage(name)) => crate::data::core_text_tracked(name),
    Some(Enemy::Pack) => t("rpg.enemy-pack"),
    Some(Enemy::Single) => t("rpg.enemy-single"),
    None => String::new(),
  });
  let revenge = Memo::new(move |_| matches!(mode.get(), Some(Mode::Revenge { .. })));
  let back_href = Signal::derive(move || {
    if revenge.get() {
      "/bestiary".to_owned()
    } else {
      bank_href("/map", version.get().as_deref(), bank.get())
    }
  });

  // ---- 战场读数：回合 / 连对 / 信号格（舞台面板头与右栏「本关目标」共用） ----
  let round_now = Signal::derive(move || run.index.get() + 1);
  // 答错会把题放回队尾，所以分母会变：它永远是「这一局要处理的总题数」。
  let round_total = Signal::derive(move || run.queue.with(Vec::len).max(1));
  // 星级只有闯关模式、并且分出胜负后才算得出来（复仇不记星级）；
  // 其余时候显示 `—`，不把「本局满电」误读成三星。
  let stars = Signal::derive(move || {
    let b = run.battle.get();
    (b.outcome() == Outcome::Victory && !revenge.get()).then(|| stars_of(&b))
  });
  let stars_text = Signal::derive(move || {
    stars
      .get()
      .map_or_else(|| "—".to_owned(), |n| n.to_string())
  });
  let round_text = Signal::derive(move || format!("{} / {}", round_now.get(), round_total.get()));
  // 上限只取 core 的常量：`stars_of` 的满格数与这里、与 i18n 的占位符必须是同一个值。
  let signal_text =
    Signal::derive(move || format!("{} / {}", stars_text.get(), MAX_STARS_PER_STAGE));
  let stage_meta = Signal::derive(move || {
    tf(
      "rpg.battle-stage-meta",
      &[
        &round_now.get().to_string(),
        &round_total.get().to_string(),
        &stars_text.get(),
        &MAX_STARS_PER_STAGE.to_string(),
      ],
    )
  });
  let objective_meta = Signal::derive(move || {
    let n = run.battle.with(|b| b.enemy_max);
    if revenge.get() {
      tp("rpg.battle-objective-revenge", n, &[&n.to_string()])
    } else {
      tp("rpg.battle-objective-stage", n, &[&n.to_string()])
    }
  });
  // 页头徽标：闯关用分类名，复仇写「复仇」；数据未到时只留题库类别。
  let mode_tag = Signal::derive(move || match meta.with(|m| m.as_ref().map(|m| m.enemy)) {
    Some(Enemy::Stage(name)) => crate::data::core_text_tracked(name),
    Some(_) => t("rpg.mode-revenge"),
    None => String::new(),
  });

  // 舞台外形：闯关按分类取矢量怪物 / 干扰频谱；数据未到时用通用噪声。
  let sprite_qrm = move || {
    meta.with(|m| {
      m.as_ref().map_or(
        ("mon_noise", ham_web_core::rig_panel::QrmKind::Garble),
        |m| (m.sprite, m.qrm),
      )
    })
  };

  // 题卡（两套皮肤共用）：现代风在左栏舞台面板下方，像素风跟在舞台后面。
  let question_card = move || {
    let revealed = Signal::derive(move || run.feedback.with(Option::is_some));
    run.current().map(|(i, q)| {
      let expl = q.clone();
      view! {
        <QuestionCard
          index=i
          total=run.queue.with(Vec::len)
          question=q
          selected=run.answer
          on_change=Callback::new(move |a: Vec<String>| {
            if !revealed.get_untracked() {
              run.answer.set(a);
            }
          })
          show_answer=revealed
          read_only=revealed
          hide_verdict=modern
          bank=Some(bank.get_untracked())
          explanation=Some(data::snapshot_explanation(fresh.read_only(), expl.clone()))
        />
        // 现代风的结果卡由题卡统一渲染；像素风仍是「答错才挂旧解析卡」。
        {move || {
          (!modern
            && run.feedback
              .get()
              .is_some_and(|fb| !fb.correct))
            .then(|| {
              view! { <ExplanationCard explanation=data::snapshot_explanation(fresh.read_only(), expl.clone()) /> }
            })
        }}
      }
    })
  };

  let fighting = move || {
    let (sprite, qrm) = sprite_qrm();
    if modern {
      view! {
        <div class="md-cols-7-5">
          <div class="flex min-w-0 flex-col gap-3.5">
            <BattleStagePanel
              battle=run.battle
              enemy_name=enemy_name
              enemy_sprite=sprite
              qrm=qrm
              hit=run.hit
              meta=stage_meta
            />
            {question_card()}
            <BattleFeedback feedback=run.feedback revenge=revenge.get_untracked() />
            <BattleActions run=run on_attack=on_attack on_continue=on_continue retreat_href=back_href />
          </div>
          <aside class="flex min-w-0 flex-col gap-3.5">
            <BattleObjectivePanel
              battle=run.battle
              round=round_text
              signal=signal_text
              objective=objective_meta
            />
            <BattleResultPanel />
          </aside>
        </div>
        <p class="mt-3.5 text-xs text-muted-foreground">{move || t("rpg.battle-note")}</p>
      }
        .into_any()
    } else {
      view! {
        <BattleStage
          battle=run.battle
          enemy_name=enemy_name
          enemy_sprite=sprite
          qrm=qrm
          hit=run.hit
        />
        {question_card()}
        <BattleFeedback feedback=run.feedback revenge=revenge.get_untracked() />
        <BattleActions run=run on_attack=on_attack on_continue=on_continue retreat_href=back_href />
      }
      .into_any()
    }
  };

  let failed = move |e: DeckError| {
    let message = match e {
      DeckError::NoTarget => t("rpg.no-target"),
      DeckError::Load => t("rpg.load-failed"),
      DeckError::NotFound => t("rpg.stage-not-found"),
      DeckError::Locked(prev) => tf("rpg.stage-locked", &[&t(prev)]),
      DeckError::Empty => t("rpg.no-monsters"),
    };
    view! {
      <section
        class=if crate::kit::is_modern_at_mount() {
          "md-panel space-y-4"
        } else {
          "pxl-window space-y-4 p-4"
        }
        role="alert"
      >
        <p>{message}</p>
        <div class="flex flex-wrap gap-3">
          {(e == DeckError::Load)
            .then(|| {
              view! {
                <Button variant=Variant::Default size=Size::Default on_click=on_retry>
                  {move || t("rpg.retry")}
                </Button>
              }
            })}
          <ButtonLink href=back_href variant=Variant::Outline size=Size::Default>
            {move || if revenge.get() { t("rpg.to-bestiary") } else { t("rpg.back-to-map") }}
          </ButtonLink>
        </div>
      </section>
    }
  };

  let done = move || {
    settlement.get().map(|s| {
      let (sprite, qrm) = sprite_qrm();
      if modern {
        view! {
          <div class="flex flex-col gap-3.5">
            <BattleStagePanel
              battle=run.battle
              enemy_name=enemy_name
              enemy_sprite=sprite
              qrm=qrm
              hit=run.hit
              meta=stage_meta
            />
            <BattleResult
              settlement=s
              bank=bank.get_untracked()
              version=version.get_untracked()
              on_retry=on_retry
            />
          </div>
        }
        .into_any()
      } else {
        view! {
          <BattleStage
            battle=run.battle
            enemy_name=enemy_name
            enemy_sprite=sprite
            qrm=qrm
            hit=run.hit
          />
          <BattleResult
            settlement=s
            bank=bank.get_untracked()
            version=version.get_untracked()
            on_retry=on_retry
          />
        }
        .into_any()
      }
    })
  };

  let content = move || match phase.get() {
    Phase::Loading => {
      // 骨架也按皮肤分叉：`md-skel` 是现代风的占位条，像素风用 `bg-inset` 硬块。
      let modern = crate::kit::is_modern_at_mount();
      view! {
        <div
          class=if modern { "md-panel" } else { "pxl-window space-y-3 p-4" }
          aria-live="polite"
        >
          <div
            class=if modern { "md-skel md-skel-line" } else { "h-3 bg-inset" }
            style="width: 40%"
          ></div>
          <div
            class=if modern {
              "md-skel md-skel-line mt-3"
            } else {
              "mt-3 h-3 bg-inset"
            }
            style="width: 72%"
          ></div>
        </div>
      }
      .into_any()
    }
    Phase::Failed(e) => failed(e).into_any(),
    Phase::Fighting => fighting().into_any(),
    Phase::Done => done().into_any(),
  };

  if modern {
    view! {
      <div class="md-root">
        <div class="md-page">
          <ModernPageHead
            title=Signal::derive(|| t("rpg.battle"))
            subtitle=Signal::derive(|| t("rpg.battle-subtitle"))
            badge=ViewFn::from(move || {
              view! {
                <span class="flex flex-wrap items-center gap-2">
                  {move || {
                    (!mode_tag.get().is_empty())
                      .then(|| {
                        view! {
                          <Badge tone=BadgeTone::Accent>{move || mode_tag.get()}</Badge>
                        }
                      })
                  }}
                  <Badge>{move || tf("learning.class", &[&bank.get().to_string()])}</Badge>
                </span>
              }
            })
          />
          <div class="pt-3.5">{content}</div>
        </div>
      </div>
    }
    .into_any()
  } else {
    view! {
      <h1 class="sr-only">{move || t("rpg.battle")}</h1>
      <PageContainer class="space-y-4 py-4 pb-24">{content}</PageContainer>
    }
    .into_any()
  }
}
