use leptos::prelude::*;

use crate::cn::cn;
use crate::i18n::t;

use super::control::TextValue;

/// 进度条的颜色。完成度（答题、血量、成就、上传）都用这一档，不再各写一条填充。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum ProgressTone {
  #[default]
  Accent,
  Green,
  Danger,
  Gold,
}

/// 进度条：像素「分格条」。
///
/// 槽是凹陷的深色，填充按格推进（宽度过渡用 `steps()`，不是平滑拉伸）。
/// 颜色只用 `tone`（`Danger` = 血条、`Green` = 通关绿、`Gold` = 金币色），不要再传 `pxl-bar-*` 类名：
/// 两套皮肤的映射都在这里写一次。`data-low` 在低于 25% 时让填充闪烁，提示「危险」。
///
/// `label` 是读屏用的名字；不传时沿用「答题进度」。血条 / 经验条这类**不是答题进度**的条
/// 必须传 —— 否则读屏会把玩家生命念成「答题进度 60%」。
#[component]
pub fn Progress(
  #[prop(into)] value: Signal<i64>,
  #[prop(optional, into)] label: Option<TextValue>,
  #[prop(optional, into)] tone: Signal<ProgressTone>,
  #[prop(optional, into)] class: String,
  /// 静帧：不画「进行中」那一格的呼吸灯。读数面板里的进度（图鉴的排查进度）用它 ——
  /// 它只是把比例画出来，不是「正在答题」。
  #[prop(optional)]
  quiet: bool,
) -> impl IntoView {
  // 现代风：设计板的 40 格仪表条（每格 1px 圆角、2px 间隙），
  // 像素风仍是按格推进的 `pxl-bar`。
  let modern = crate::kit::is_modern_at_mount();
  // 语气是信号：`ProgressRow` 这类「达标转绿」的调用方只翻转语气，不重建整条。
  let tone_name = move || match tone.get() {
    ProgressTone::Accent => "accent",
    ProgressTone::Green => "green",
    ProgressTone::Danger => "danger",
    ProgressTone::Gold => "gold",
  };
  // 像素风的血条 / 通关 / 金币色仍是既有的 `pxl-bar-*`，由语气补上，调用方不必再记类名。
  let pixel_tone = move || match tone.get() {
    ProgressTone::Accent => "",
    ProgressTone::Green => "pxl-bar-win",
    ProgressTone::Danger => "pxl-bar-hp",
    ProgressTone::Gold => "pxl-bar-gold",
  };
  let aria_label = move || {
    label
      .as_ref()
      .map_or_else(|| t("common.answering-progress"), TextValue::get)
  };
  if modern {
    let class = cn(&["md-bar-cells", &class]);
    // 40 格只建一次，每格的状态各自订阅进度：进度每动一下只改变化的那几格的属性，
    // 不再整串重建 40 个节点。
    return view! {
      <div
        data-slot="progress"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=move || value.get().clamp(0, 100).to_string()
        aria-label=aria_label
        data-low=move || (value.get().clamp(0, 100) < 25).to_string()
        data-tone=tone_name
        data-pause-offscreen=""
        class=class
      >
        {(0..40_i64)
          .map(|i| {
            let state = move || {
              let v = value.get().clamp(0, 100);
              let filled = (v * 40 + 50) / 100;
              if i < filled {
                "done"
              } else if i == filled && v < 100 && !quiet {
                "now"
              } else {
                "empty"
              }
            };
            view! { <i class="md-bar-cell" data-state=state aria-hidden="true"></i> }
          })
          .collect_view()}
      </div>
    }
    .into_any();
  }
  view! {
    <div
      data-slot="progress"
      role="progressbar"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow=move || value.get().clamp(0, 100).to_string()
      aria-label=aria_label
      data-low=move || (value.get().clamp(0, 100) < 25).to_string()
      class=move || cn(&["pxl-bar", pixel_tone(), &class])
    >
      <div
        data-slot="progress-indicator"
        class="pxl-bar-fill"
        style=move || format!("width: {}%", value.get().clamp(0, 100))
      ></div>
    </div>
  }
  .into_any()
}
