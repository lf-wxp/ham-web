//! 左栏「图鉴读数 / DEX」面板：活跃 / 已消除 / 可排查三格读数 + 40 格排查进度 + 口径注。
//!
//! 读数与进度只读本地数据（错题本条数 / 已消除 key 数 / 到期条数），不做交互。
//! 进度是静帧：它不是「正在答题」，不画呼吸灯（`Progress(quiet)`）。

use leptos::prelude::*;

use crate::i18n::{t, tf, tp};
use crate::kit_modern::{ModernPanel, ModernReadoutRow, ReadoutCellTone, ReadoutItem};
use crate::ui::Progress;

use super::super::bestiary_state::BestiaryState;

/// 图鉴读数面板。
#[component]
pub(super) fn DexPanel(state: BestiaryState) -> impl IntoView {
  let alive = state.alive;
  let defeated = state.defeated;
  let due = state.due;
  let percent = state.percent;

  // 单位是「个 / item(s) / ud(s)」：英文与西语按数量取单复数，不能做成一条静态词条。
  let unit = |n: usize| Signal::derive(move || tp("rpg.dex-unit", n, &[]));

  let items = vec![
    ReadoutItem::new(
      Signal::derive(|| t("rpg.alive")),
      Signal::stored(alive.to_string()),
      unit(alive),
    ),
    ReadoutItem::new(
      Signal::derive(|| t("rpg.defeated")),
      Signal::stored(defeated.to_string()),
      unit(defeated),
    )
    .tone(ReadoutCellTone::Green),
    ReadoutItem::new(
      Signal::derive(|| t("rpg.due-label")),
      Signal::stored(due.to_string()),
      unit(due),
    )
    .tone(if due > 0 {
      ReadoutCellTone::Accent
    } else {
      ReadoutCellTone::Normal
    }),
  ];

  view! {
    <ModernPanel
      title=Signal::derive(|| t("rpg.dex-readouts"))
      meta=Signal::derive(|| t("rpg.local-data"))
    >
      <ModernReadoutRow items=items cols=3 narrow_cols=3 plate=true large=true />
      <div class="md-dex-progress">
        <div class="md-dex-progress-head">
          <span>{move || t("rpg.dex-progress")}</span>
          <span class="md-mono">
            {move || tf("rpg.dex-percent", &[&percent.to_string()])}
          </span>
        </div>
        <Progress
          value=Signal::stored(i64::from(percent))
          label=Signal::derive(|| t("rpg.dex-progress"))
          quiet=true
        />
      </div>
      <p class="md-dex-note">{move || t("rpg.dex-note")}</p>
    </ModernPanel>
  }
}
