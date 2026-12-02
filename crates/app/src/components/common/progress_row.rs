//! 一行「名称 · n / 目标」加完成度条：奖项、配额、猎取进度共用。
//!
//! 条本身是 [`Progress`]（完成度的唯一实现）；这里只管标题行的排版与「达成后转绿」的语气，
//! 免得每个页面各写一遍 `label + 数字 + h-2 bg-muted`。

use leptos::prelude::*;

use crate::i18n::t;
use crate::ui::{Progress, ProgressTone, TextValue};

/// 完成度行。`done` 可以是信号（计数会变的场景）；百分比取整后夹在 0–100。
#[component]
pub fn ProgressRow(
  #[prop(into)] label: TextValue,
  #[prop(into)] done: Signal<usize>,
  target: usize,
  /// 不传则「未达标蓝、达标绿」。要固定颜色（QSL 已收 / 待回）时显式给。
  #[prop(optional)]
  tone: Option<ProgressTone>,
  /// 达标后在数字旁写「已达成」。
  #[prop(optional)]
  mark_done: bool,
) -> impl IntoView {
  let modern = crate::kit::is_modern_at_mount();
  // `done` 先夹到目标再乘：既防 `usize` 溢出，又让超额时直接得 100；
  // `target == 0` 没有「进度」可言，按已完成处理。
  let percent = Signal::derive(move || {
    if target == 0 {
      return 100;
    }
    i64::try_from(done.get().min(target).saturating_mul(100) / target).unwrap_or(100)
  });
  let reached = Signal::derive(move || done.get() >= target);
  // `Progress` 的 `tone` 是信号：达标翻转只改属性，`done` 逐次变化只更新格子状态，
  // 不重建条（过去靠「语气翻转才重建」绕，结果把 `Gold` / `Danger` 悄悄吞成蓝色）。
  let bar_tone = Signal::derive(move || row_tone(tone, reached.get()));
  let head_label = label.clone();
  view! {
    <div class=if modern { "md-award" } else { "" }>
      <div class=if modern { "md-award-head" } else { "mb-1 flex items-center justify-between text-xs" }>
        <span>{move || head_label.get()}</span>
        <span class=if modern { "md-mono md-muted md-sm" } else { "tabular-nums text-muted-foreground" }>
          {move || format!("{} / {target}", done.get())}
          {move || {
            (mark_done && reached.get())
              .then(|| {
                if modern {
                  view! { <span class="md-award-done">{move || t("log.achieved")}</span> }.into_any()
                } else {
                  view! { <span class="ml-1.5 text-win-text">{move || t("log.achieved")}</span> }
                    .into_any()
                }
              })
          }}
        </span>
      </div>
      <Progress value=percent tone=bar_tone label=label />
    </div>
  }
}

/// 条的语气：显式给了就原样用（`Green` / `Gold` / `Danger` 都要透传），没给则「未达标蓝、达标绿」。
fn row_tone(explicit: Option<ProgressTone>, reached: bool) -> ProgressTone {
  explicit.unwrap_or(if reached {
    ProgressTone::Green
  } else {
    ProgressTone::Accent
  })
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn explicit_tone_is_passed_through_for_every_variant() {
    for tone in [
      ProgressTone::Accent,
      ProgressTone::Green,
      ProgressTone::Danger,
      ProgressTone::Gold,
    ] {
      // 显式语气不随达标与否改变（QSL「待回」传 Gold，达标时也不能转绿）。
      assert_eq!(row_tone(Some(tone), false), tone);
      assert_eq!(row_tone(Some(tone), true), tone);
    }
  }

  #[test]
  fn default_tone_turns_green_when_reached() {
    assert_eq!(row_tone(None, false), ProgressTone::Accent);
    assert_eq!(row_tone(None, true), ProgressTone::Green);
  }
}
