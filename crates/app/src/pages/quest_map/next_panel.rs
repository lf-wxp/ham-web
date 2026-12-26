//! 通联路线（现代风）· 下一站面板：本关组卷、开始通联 / 自由练习。
//!
//! 设计板 `docs/design/modern/s9/src/pages/quest.js` 的左栏第一块。全部通关后同一块换成
//! 奖杯 + 去模拟考试的入口（设计板「全部通关」那一行状态）。
//! 怪物插画仍保留：它是战斗舞台同一套矢量角色，地图上看一眼就知道下一关对手是谁。

use ham_web_core::Bank;
use ham_web_core::rpg::{STAGE_SIZE, Stage};
use leptos::prelude::*;

use super::model::station_name;
use crate::components::common::SectionCard;
use crate::i18n::{t, tf};
use crate::kit_modern::{EmblemTone, MIcon, ModernEmblem, ModernMonster, ModernPanelBody};
use crate::pages::bank_href;
use crate::rpg::monster_sprite;
use crate::ui::{Badge, BadgeTone, ButtonLink, Variant};
use crate::util::encode_uri_component;

/// 「下一站」面板。`stage` 为 `None` 表示整条路线都通关了。
#[component]
pub(super) fn NextPanel(
  stage: Option<Stage>,
  /// 推荐站的站序（从 1 开始），用于 `STAGE NN`。
  stage_no: usize,
  bank: Bank,
  version: Option<String>,
) -> impl IntoView {
  let Some(stage) = stage else {
    let exam = bank_href("/exam", version.as_deref(), bank);
    return view! {
      <SectionCard
        title=Signal::derive(|| t("rpg.next-panel"))
        meta=ViewFn::from(|| t("rpg.all-cleared-meta"))
      >
        <ModernPanelBody class="md-next-panel">
          <div class="md-next-cleared">
            <ModernEmblem
              icon=MIcon::Trophy
              tone=EmblemTone::Gold
              size=64
              locked=Signal::stored(false)
            />
            <div class="flex min-w-0 flex-col gap-1">
              // `id` 是 e2e 的定位契约（`ui_spec.spec.ts` 量窄屏下标题没有塌成竖排），不是 aria 引用。
              <h2 id="next-quest-title" class="md-next-panel-title">
                {move || t("rpg.all-cleared")}
              </h2>
              <p class="md-muted md-sm">{move || t("rpg.all-cleared-hint")}</p>
            </div>
          </div>
          <div class="md-rule"></div>
          <div class="md-next-panel-actions">
            <ButtonLink variant=Variant::Default href=exam>
              {move || t("rpg.to-boss")}
            </ButtonLink>
          </div>
        </ModernPanelBody>
      </SectionCard>
    }
    .into_any();
  };

  // 每关默认抽 STAGE_SIZE 题，题库不足时按实际题量。
  let round = stage.count.min(STAGE_SIZE);
  let battle = format!(
    "{}&stage={}",
    bank_href("/battle", version.as_deref(), bank),
    encode_uri_component(stage.key)
  );
  let practice = format!(
    "{}&topic={}",
    bank_href("/practice", version.as_deref(), bank),
    encode_uri_component(stage.key)
  );

  view! {
    <SectionCard
      title=Signal::derive(|| t("rpg.next-panel"))
      meta=ViewFn::from(move || {
        tf(
          "rpg.next-panel-meta",
          &[&format!("{stage_no:02}"), &round.to_string()],
        )
      })
    >
      <ModernPanelBody class="md-next-panel">
        <div class="md-next-panel-main">
          <ModernMonster sprite=monster_sprite(stage.key) size=64 />
          <div class="md-next-panel-body">
            <div class="md-next-panel-tags">
              // `id` 同上：e2e 定位契约。
              <h2 id="next-quest-title" class="md-next-panel-title">
                {move || station_name(&stage)}
              </h2>
              <Badge tone=BadgeTone::Accent>{move || t("rpg.stage-open")}</Badge>
              <Badge>
                {move || {
                  tf(
                    "rpg.next-bank-tag",
                    &[&stage.count.to_string(), &round.to_string()],
                  )
                }}
              </Badge>
            </div>
            <p class="md-muted md-sm">{move || t(stage.desc)}</p>
          </div>
        </div>
        <div class="md-rule"></div>
        <div class="md-next-panel-actions">
          <ButtonLink variant=Variant::Default href=battle tx=true>
            {move || t("rpg.start-battle")}
          </ButtonLink>
          <ButtonLink variant=Variant::Outline href=practice>
            {move || t("rpg.practice-stage")}
          </ButtonLink>
        </div>
        <p class="md-muted md-sm">{move || t("rpg.next-note")}</p>
      </ModernPanelBody>
    </SectionCard>
  }
  .into_any()
}
