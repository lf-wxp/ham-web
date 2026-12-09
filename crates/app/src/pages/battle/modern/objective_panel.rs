//! 本关目标面板（设计板「本关目标 / OBJECTIVE」）：回合 / 连对 / 信号格三个读数。
//!
//! 三个读数全部来自当前这一局：回合 = 当前题序号 / 队列长度（答错会把题放回队尾，
//! 所以分母会变），连对 = 当前连击，信号格 = 胜利后按剩余电量算出的 1–3 格，
//! 未分胜负时显示 `—`。面板头的口径是「答对 N 题」（闯关）或「排查 N 个干扰」（复仇）。

use ham_web_core::rpg::Battle;
use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernReadoutRow, ReadoutItem};

/// 本关目标面板。
#[component]
pub(in crate::pages::battle) fn BattleObjectivePanel(
  #[prop(into)] battle: Signal<Battle>,
  /// `回合 3 / 10` 这类已格式化的读数。
  #[prop(into)]
  round: Signal<String>,
  /// `— / 3` 或胜利后的 `3 / 3`。
  #[prop(into)]
  signal: Signal<String>,
  /// 面板头口径（`答对 10 题` / `排查 8 个干扰`）。
  #[prop(into)]
  objective: Signal<String>,
) -> impl IntoView {
  let items = vec![
    ReadoutItem::new(
      Signal::derive(|| t("rpg.battle-round")),
      round,
      String::new(),
    ),
    ReadoutItem::new(
      Signal::derive(|| t("rpg.combo-label")),
      Signal::derive(move || battle.get().combo.to_string()),
      String::new(),
    ),
    ReadoutItem::new(
      Signal::derive(|| t("rpg.battle-signal")),
      signal,
      String::new(),
    ),
  ];
  view! {
    <ModernPanel
      class="md-battle-objective"
      title=Signal::derive(|| t("rpg.battle-objective"))
      meta=objective
    >
      // 设计板是「一格一行」：标签在左、读数在右，每行一条行动色左轨。
      <ModernReadoutRow items=items cols=1 narrow_cols=1 plate=true />
      <p class="mt-3.5 text-xs text-muted-foreground">
        {move || t("rpg.battle-objective-note")}
      </p>
    </ModernPanel>
  }
}
