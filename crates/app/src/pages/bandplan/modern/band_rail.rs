//! 波段内轨道：一条窗口 / 避让段画在所属波段的整段里。
//!
//! 轨道只做扫读（可读名称由 `role="img"` 的 `aria-label` 承担）；`guard` 是窗口中间
//! 扣掉的保护带，画成红色缺口但不单独写读数；两端刻度是波段上下限。

use ham_web_core::bandplan::{band_bounds, format_bound, guard_span, plan_for, rail_span};
use leptos::prelude::*;

use crate::kit_modern::left_style;

/// 轨道语气：窗口（行动色）或避让（红）。
#[derive(Clone, Copy, PartialEq, Eq)]
pub(super) enum RailTone {
  Win,
  Avoid,
}

impl RailTone {
  const fn slug(self) -> &'static str {
    match self {
      Self::Win => "win",
      Self::Avoid => "avoid",
    }
  }
}

fn span_style(left: f64, width: f64) -> String {
  format!("{};width:{width:.2}%", left_style(left))
}

#[component]
pub(super) fn BandRail(
  tone: RailTone,
  band: &'static str,
  range: &'static str,
  /// 是否把窗口里的「除去」保护带画成红色缺口。
  guard: bool,
  #[prop(into)] label: Signal<String>,
) -> impl IntoView {
  let plan = plan_for(band);
  let span = plan.and_then(|plan| rail_span(plan, range));
  let guard_rail = if guard {
    plan.and_then(|plan| guard_span(plan, range))
  } else {
    None
  };
  let bounds = plan.and_then(band_bounds);
  let on = span.map(|span| {
    view! {
      <span class="md-bp-rail-on" style=span_style(span.left, span.width)></span>
    }
  });
  let guard_node = guard_rail.map(|span| {
    view! {
      <span class="md-bp-rail-guard" style=span_style(span.left, span.width)></span>
    }
  });
  let (low, high) = match bounds {
    Some((lo, hi)) => (format_bound(lo), format_bound(hi)),
    None => (String::new(), String::new()),
  };

  view! {
    <div
      class="md-bp-rail"
      data-tone=tone.slug()
      role="img"
      aria-label=move || label.get()
    >
      <span class="md-bp-rail-track"></span>
      {on}
      {guard_node}
      <span class="md-bp-rail-tick md-mono" style=left_style(0.0)>{low}</span>
      <span class="md-bp-rail-tick md-mono" style="right:0">{high}</span>
    </div>
  }
}
