//! 趋势柱的图例：新题 / 复习 / 日均（方块与虚线）。

use leptos::prelude::*;

use crate::ui::TextValue;

/// 图例色块的三种语义。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum TrendLegendKind {
  New,
  Review,
  Mean,
}

impl TrendLegendKind {
  const fn attr(self) -> &'static str {
    match self {
      Self::New => "new",
      Self::Review => "review",
      Self::Mean => "mean",
    }
  }
}

/// 一条图例。
#[derive(Clone)]
pub struct TrendLegendItem {
  pub kind: TrendLegendKind,
  pub label: TextValue,
}

impl TrendLegendItem {
  /// 建一条图例。
  pub fn new(kind: TrendLegendKind, label: impl Into<TextValue>) -> Self {
    Self {
      kind,
      label: label.into(),
    }
  }
}

/// 趋势柱图例。
#[component]
pub fn ModernTrendLegend(items: Vec<TrendLegendItem>) -> impl IntoView {
  view! {
    <div class="md-trend-legend">
      {items
        .into_iter()
        .map(|item| {
          view! {
            <span class="md-trend-legend-item">
              <i class="md-trend-swatch" data-kind=item.kind.attr() aria-hidden="true"></i>
              <span>{move || item.label.get()}</span>
            </span>
          }
        })
        .collect_view()}
    </div>
  }
}
