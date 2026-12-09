//! 像素风的干扰卡片：一道错题 = 一块会随血量降低的干扰频谱 + 题干与排查入口。
//!
//! 现代风的单行档案在 `super::modern`，两套皮肤不共享 DOM。

use ham_web_core::mistake_book::MistakeRecord;
use ham_web_core::rig_panel::qrm_kind;
use leptos::prelude::*;

use crate::components::radio::QrmSignature;
use crate::i18n::{t, tp};
use crate::ui::{ButtonLink, Progress, Size, Variant};
use crate::util::encode_uri_component;

use super::bestiary_state::topic_text;

const DAY_MS: i64 = 86_400_000;

/// 一只怪物。`top_key` / `top_name` 决定外形与专题标签（无分类码的题归到「其它」）。
#[component]
pub(super) fn MonsterCard(
  record: MistakeRecord,
  top_key: &'static str,
  top_name: &'static str,
  now: i64,
) -> impl IntoView {
  // 怪物生命 = 距离「掌握」还差几次连对。
  let target = record.target_streak();
  let left = target.saturating_sub(record.streak);
  let hp = i64::from(left) * 100 / i64::from(target.max(1));
  let due = record.is_due(now);
  let days = ((record.due_ms - now).max(0) + DAY_MS - 1) / DAY_MS;
  // 没有题号时写 `—`：专题名在右边另有一格，这里回填 `top_name` 会把词条 key（`rpg.topic-other`）原样漏出来。
  let code = record
    .question
    .j_code()
    .map_or_else(|| "—".to_owned(), ToOwned::to_owned);
  let href = format!(
    "/battle?mode=revenge&key={}",
    encode_uri_component(&record.key)
  );
  let wrong = record.wrong_count;

  view! {
    <li class="pxl-window flex gap-3 p-3">
      // 这道错题的干扰频谱：静帧（列表里一屏几十张，不让每张都在动），强度随剩余「血量」降。
      <div class="pxl-display shrink-0 self-start p-1">
        <QrmSignature kind=qrm_kind(top_key) strength=hp as f64 / 100.0 cols=10 rows=6 />
      </div>
      <div class="min-w-0 flex-1 space-y-1">
        <div class="pxl-label flex flex-wrap gap-x-2 text-xs text-muted-foreground">
          <span>{code}</span>
          <span class="truncate">{move || topic_text(top_key, top_name)}</span>
        </div>
        <p class="line-clamp-2 text-sm">{record.question.question.clone()}</p>
        <div class="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span>{move || tp("learning.wrong-times", wrong, &[&wrong.to_string()])}</span>
          <span class=if due { "text-hp-text" } else { "" }>
            {move || {
              if due {
                t("rpg.monster-due")
              } else {
                tp("rpg.monster-wait", days, &[&days.to_string()])
              }
            }}
          </span>
        </div>
        <Progress
          value=hp
          tone=crate::ui::ProgressTone::Danger
          label=Signal::derive(move || t("rpg.enemy-hp-label"))
          class="h-3"
        />
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs tabular-nums text-muted-foreground">
            {move || tp("rpg.monster-hits-left", u32::from(left), &[&left.to_string()])}
          </span>
          <ButtonLink href=href variant=Variant::Outline size=Size::Sm>
            {move || t("rpg.monster-challenge")}
          </ButtonLink>
        </div>
      </div>
    </li>
  }
}
