//! 读数卡：一个标题、一个当前值、一枚状态标签，底部一条细波形。
//!
//! 首页「实时传播」三张卡（太阳通量 / 地磁 / 最佳波段）共用的通用件。
//! 波形只是「这一项在动」的装饰（`aria-hidden`），不是真实历史：这里没有历史序列，
//! 数值本身才是读数；状态标签就是 [`Badge`]（设计板的 `s9-tag`），色调由 `tone` 映射：
//! [`MetricTone`]：Good → 绿、Warn → 橙、Muted → 中性描边。不再另写一套标签样式。
//!
//! 与 `ModernStatValue` 分工：那个是「累计量」，要滚动起跳；这里是「外部世界的当前值」，
//! 加载中画骨架而不是 0。

use leptos::prelude::*;

use crate::ui::{Badge, BadgeTone};

/// 状态标签的色调：好 / 注意 / 中性。
///
/// 取代原先的 `&'static str`（`"good"` / `"warn"` / `"muted"`）：字符串写错一个字母不会有任何报错，
/// 只会悄悄落到中性色。core 的 `condition_tone` 仍返回字符串，转换集中在 [`MetricTone::from_core`]。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum MetricTone {
  Good,
  Warn,
  Muted,
}

impl MetricTone {
  /// core 的色条档位（`good` / `warn` / `muted` / `unknown`）→ 色调；不认识的一律中性。
  #[must_use]
  pub fn from_core(tone: &str) -> Self {
    match tone {
      "good" => Self::Good,
      "warn" => Self::Warn,
      _ => Self::Muted,
    }
  }

  const fn badge(self) -> BadgeTone {
    match self {
      Self::Good => BadgeTone::Green,
      Self::Warn => BadgeTone::Accent,
      Self::Muted => BadgeTone::Neutral,
    }
  }
}

/// 一张读数卡。整卡是一个链接（点进对应的详情页）。
#[component]
pub fn ModernMetricCard(
  #[prop(into)] label: Signal<String>,
  /// 当前值。加载中会被骨架替换。
  #[prop(into)]
  value: Signal<String>,
  /// 右上角的状态标签；`None` 不显示。
  #[prop(into)]
  tag: Signal<Option<String>>,
  /// 标签色调。
  #[prop(into)]
  tone: Signal<MetricTone>,
  #[prop(into)] loading: Signal<bool>,
  /// 七根柱的高度百分比（0–100），只做视觉。
  bars: &'static [u8],
  href: &'static str,
) -> impl IntoView {
  view! {
    <a class="md-metric-card" href=href>
      <div class="md-metric-card-head">
        <span class="md-label">{move || label.get()}</span>
        // 语气与文字都可能晚到（读数是异步取的），所以整枚徽标放在响应式闭包里重建。
        {move || {
          tag.get()
            .map(|text| {
              view! { <Badge tone=tone.get().badge()>{text}</Badge> }
            })
        }}
      </div>
      <span class="md-metric-card-value">
        {move || {
          if loading.get() {
            view! { <span class="md-skel md-metric-card-skel" aria-hidden="true"></span> }
              .into_any()
          } else {
            view! { {value.get()} }.into_any()
          }
        }}
      </span>
      <div class="md-metric-card-bars" aria-hidden="true">
        // `--i`：这根柱在波形里的序号，CSS 用它把七根的相位错开。
        {bars
          .iter()
          .enumerate()
          .map(|(i, h)| view! { <i style=format!("height: {h}%; --i: {i}")></i> })
          .collect_view()}
      </div>
    </a>
  }
}
