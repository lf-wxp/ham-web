//! 按天双段柱图：下半复习、上半新题，最后 N 列窗口底色 + 日均虚线。

use leptos::prelude::*;

use crate::ui::TextValue;

/// 一根柱的数据。
#[derive(Clone)]
pub struct TrendBar {
  /// 柱下日期（两位日号，如 `04`）。
  pub label: String,
  /// 当日总量（柱高）。
  pub total: u32,
  /// 上半段（新题）；超过总量时按总量夹住。
  pub part: u32,
  /// 悬停 / 键盘游标读出的一句话（日期 + 总数 + 新题 / 复习）。
  pub tip: TextValue,
}

impl TrendBar {
  /// 建一根柱。
  pub fn new(label: impl Into<String>, total: u32, part: u32, tip: impl Into<TextValue>) -> Self {
    Self {
      label: label.into(),
      total,
      part,
      tip: tip.into(),
    }
  }
}

/// 按天的双段趋势柱。
#[component]
pub fn ModernTrendBars(
  bars: Vec<TrendBar>,
  /// 整图的无障碍名；读屏只在容器上停一次。
  #[prop(into)]
  aria_label: TextValue,
  /// 窗口底色起始下标（最后 `len - window_start` 列）；不传则不画窗口。
  #[prop(optional)]
  window_start: Option<usize>,
  /// 窗口下方两段标签（左「前 7 天」/ 右「近 7 天」）。
  #[prop(optional)]
  window_labels: Option<(TextValue, TextValue)>,
  /// 全零时的空态（绘图区居中，坐标轴与窗口底色保留）。
  #[prop(optional)]
  empty: Option<ViewFn>,
) -> impl IntoView {
  let n = bars.len();
  let max = bars.iter().map(|b| b.total).max().unwrap_or(0);
  let is_empty = max == 0;
  let total: u64 = bars.iter().map(|b| u64::from(b.total)).sum();
  let mean_pct = if n == 0 || max == 0 {
    0.0
  } else {
    (total as f64 / n as f64) / f64::from(max) * 100.0
  };
  let window_start = window_start.unwrap_or(n);
  let window_pct = if n == 0 {
    0.0
  } else {
    window_start as f64 / n as f64 * 100.0
  };
  let has_window = window_start < n;

  // 游标只在图内保留一份：`None` = 没有选中任何一天。
  let cursor = RwSignal::new(None::<usize>);
  // 键盘聚焦（`:focus-visible`）时游标由方向键持有，鼠标移出不清；鼠标点击也会让图拿到焦点，
  // 那种不算 —— 否则点一下之后气泡会一直挂着，直到点到图外面。
  let plot_ref = NodeRef::<leptos::html::Div>::new();
  let keyboard_focus = RwSignal::new(false);
  let last = n.saturating_sub(1);
  let on_key = move |ev: web_sys::KeyboardEvent| {
    if n == 0 {
      return;
    }
    let current = cursor.get_untracked();
    let next = match ev.key().as_str() {
      "ArrowRight" => Some(current.map_or(0, |i| (i + 1).min(last))),
      "ArrowLeft" => Some(current.map_or(last, |i| i.saturating_sub(1))),
      "Home" => Some(0),
      "End" => Some(last),
      "Escape" => {
        cursor.set(None);
        return;
      }
      _ => return,
    };
    ev.prevent_default();
    // 用方向键动过游标就是键盘在操作：即使焦点最初来自鼠标点击，之后鼠标移出也不该抢走游标。
    keyboard_focus.set(true);
    cursor.set(next);
  };

  let bars_view = bars
    .clone()
    .into_iter()
    .enumerate()
    .map(|(index, bar)| {
      let height = if max == 0 {
        0.0
      } else {
        f64::from(bar.total) / f64::from(max) * 100.0
      };
      let part = bar.part.min(bar.total);
      let part_pct = if bar.total == 0 {
        0.0
      } else {
        f64::from(part) / f64::from(bar.total) * 100.0
      };
      let review_pct = 100.0 - part_pct;
      let zero = bar.total == 0 && !is_empty;
      view! {
        <div
          class="md-trend-col"
          data-cursor=move || (cursor.get() == Some(index)).then_some("true")
          aria-hidden="true"
          on:mouseenter=move |_| cursor.set(Some(index))
          on:click=move |_| cursor.set(Some(index))
        >
          {if zero {
            view! { <i class="md-trend-zero"></i> }.into_any()
          } else {
            view! {
              <i class="md-trend-bar" style=format!("height:{height:.3}%")>
                <i class="md-trend-seg md-trend-seg-new" style=format!("height:{part_pct:.3}%")></i>
                <i class="md-trend-seg md-trend-seg-review" style=format!("height:{review_pct:.3}%")>
                </i>
              </i>
            }
              .into_any()
          }}
        </div>
      }
    })
    .collect_view();

  let labels_view = bars
    .iter()
    .map(|bar| view! { <span class="md-trend-label">{bar.label.clone()}</span> })
    .collect_view();

  // 游标气泡：随 `cursor` 重算，位置由 `--i` / `--n` 交给 CSS 夹住两端。
  let tip_view = {
    let bars = bars.clone();
    move || match cursor
      .get()
      .and_then(|index| bars.get(index).map(|bar| (index, bar.tip.clone())))
    {
      Some((index, tip)) => view! {
        <div class="md-trend-tip" aria-hidden="true" style=format!("--i:{index};--n:{n}")>
          {move || tip.get()}
        </div>
      }
      .into_any(),
      None => ().into_any(),
    }
  };
  // 读屏通道：气泡是装饰（`aria-hidden`），播报走这个常驻的 `aria-live` 区域 ——
  // 「新建即播报」在多数读屏上并不可靠。
  let live_view = {
    let bars = bars.clone();
    move || {
      cursor
        .get()
        .and_then(|index| bars.get(index).map(|bar| bar.tip.get()))
        .unwrap_or_default()
    }
  };

  let empty_view = is_empty
    .then(|| empty.map(|empty| view! { <div class="md-trend-empty">{empty.run()}</div> }))
    .flatten();

  view! {
    <div class="md-trend" data-empty=is_empty.then_some("true")>
      <div class="md-trend-axis" aria-hidden="true">
        <span>{if is_empty { "—".to_owned() } else { max.to_string() }}</span>
        <span>"0"</span>
      </div>
      <div class="md-trend-main">
        <div
          class="md-trend-plot"
          node_ref=plot_ref
          tabindex="0"
          role="group"
          aria-label=move || aria_label.get()
          style=format!("--n:{n}")
          on:keydown=on_key
          on:focus=move |_| {
            let visible = plot_ref
              .get_untracked()
              .and_then(|el| el.matches(":focus-visible").ok())
              .unwrap_or(false);
            keyboard_focus.set(visible);
            if visible && n > 0 && cursor.get_untracked().is_none() {
              cursor.set(Some(last));
            }
          }
          on:focusout=move |_| {
            keyboard_focus.set(false);
            cursor.set(None);
          }
          on:mouseleave=move |_| {
            if !keyboard_focus.get_untracked() {
              cursor.set(None);
            }
          }
        >
          {has_window
            .then(|| {
              view! {
                <i
                  class="md-trend-band"
                  style=format!("left:{window_pct:.3}%")
                  aria-hidden="true"
                ></i>
                <i
                  class="md-trend-divider"
                  style=format!("left:{window_pct:.3}%")
                  aria-hidden="true"
                ></i>
              }
            })}
          {(!is_empty)
            .then(|| {
              view! {
                <i
                  class="md-trend-mean"
                  style=format!("bottom:{mean_pct:.3}%")
                  aria-hidden="true"
                ></i>
              }
            })}
          {bars_view}
          {tip_view}
          {empty_view}
        </div>
        <span class="sr-only" aria-live="polite">{live_view}</span>
        <div class="md-trend-labels" aria-hidden="true" style=format!("--n:{n}")>
          {labels_view}
        </div>
        {window_labels
          .map(|(before, after)| {
            view! {
              <div class="md-trend-windows" aria-hidden="true">
                <span>{move || before.get()}</span>
                <span>{move || after.get()}</span>
              </div>
            }
          })}
      </div>
    </div>
  }
}
