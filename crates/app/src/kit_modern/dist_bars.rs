//! 分布柱图：一组纵向迷你柱（高度百分比）+ 柱下的标签行。
//!
//! 题库浏览的「题型分布」（单选 / 多选）与错题本「复习前瞻」的日期柱共用这一形态。
//! 柱形与首页 `.md-metric-card-bars` 同源（`--md-bar-*` 渐变 + 绿色顶沿），
//! 只是静态读数、不带走波形动画。柱体是纯装饰（`aria-hidden`），读数由标签行承担。

use leptos::prelude::*;

use crate::ui::TextValue;

/// 分布柱图的一根柱：高度百分比（0–100，超出会被 CSS 裁剪）与柱下的标签。
#[derive(Debug, Clone)]
pub struct DistBar {
  pub value: Signal<f64>,
  pub label: Option<TextValue>,
  /// 柱顶的读数（计数 / 百分比这类绝对量）。`None` 时不画读数行；
  /// 只要有一根柱给了读数，整行按相同的列宽对齐，空着的位置留空。
  pub value_text: Option<TextValue>,
}

/// 纵向迷你柱图。标签行只在有柱声明了 `label` 时渲染。
#[component]
pub fn ModernDistBars(
  /// 柱集合；柱序即左右顺序。
  #[prop(into)]
  bars: Signal<Vec<DistBar>>,
  /// 可选的均值线（0–100，与柱同一条百分比轴）：设计板「最近 7 天」那条虚线。
  /// 只画一条 1px 虚线，不参与布局，也不影响柱宽的归一。
  #[prop(optional, into)]
  mean: Option<Signal<f64>>,
) -> impl IntoView {
  let has_labels = Memo::new(move |_| bars.with(|bs| bs.iter().any(|b| b.label.is_some())));
  let has_values = Memo::new(move |_| bars.with(|bs| bs.iter().any(|b| b.value_text.is_some())));
  let clamp = move |v: f64| {
    if v.is_finite() {
      v.clamp(0.0, 100.0)
    } else {
      0.0
    }
  };
  view! {
    {move || {
      has_values
        .get()
        .then(|| {
          view! {
            <div class="md-dist-values" aria-hidden="true">
              {bars
                .get()
                .iter()
                .map(|bar| {
                  let bar = bar.clone();
                  view! {
                    <span class="md-dist-value">
                      {move || bar.value_text.as_ref().map(TextValue::get)}
                    </span>
                  }
                })
                .collect_view()}
            </div>
          }
        })
    }}
    <div class="md-dist-bars" aria-hidden="true">
      {move || {
        bars
          .get()
          .iter()
          .map(|bar| {
            let bar = bar.clone();
            view! { <i style=move || format!("height: {:.1}%", clamp(bar.value.get()))></i> }
          })
          .collect_view()
      }}
      {move || {
        mean
          .map(|mean| {
            view! {
              <span
                class="md-dist-mean"
                style=move || format!("bottom: {:.1}%", clamp(mean.get()))
              ></span>
            }
          })
      }}
    </div>
    {move || {
      has_labels
        .get()
        .then(|| {
          view! {
            // 有柱顶读数时标签按列宽居中对齐（直方图），否则两端对齐（两三根大柱）。
            <div class="md-dist-labels" data-aligned=move || has_values.get().then_some("")>
              {bars
                .get()
                .iter()
                .map(|bar| {
                  let bar = bar.clone();
                  view! {
                    <span class="md-label">{move || bar.label.as_ref().map(TextValue::get)}</span>
                  }
                })
                .collect_view()}
            </div>
          }
        })
    }}
  }
}
