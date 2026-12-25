use leptos::prelude::*;

use crate::i18n::t;
use crate::ui::TextValue;

/// 规模读数的条数取自静态表；标签和小注独立响应语言与词典加载。
pub struct BandReading {
  count: usize,
  label: TextValue,
  note: TextValue,
}

impl BandReading {
  pub fn new(count: usize, label: TextValue, note: impl Into<TextValue>) -> Self {
    Self {
      count,
      label,
      note: note.into(),
    }
  }
}

/// 数字和标签同行或上下堆叠；小注始终独占一行。
#[derive(Clone, Copy)]
pub enum ReadoutLayout {
  Inline,
  Stacked,
}

/// 与 `ModernReadoutRow` 的「标签 / 数值 / 单位」不同，规模带以数字开头，四项同权。
#[component]
pub fn ModernReadoutBand(layout: ReadoutLayout, readings: [BandReading; 4]) -> impl IntoView {
  let layout = match layout {
    ReadoutLayout::Inline => "inline",
    ReadoutLayout::Stacked => "stacked",
  };
  view! {
    <div
      class="md-readout-band"
      data-layout=layout
      role="list"
      aria-label=move || t("knowledge.fl-readout-aria")
    >
      {readings
        .into_iter()
        .zip(["blue", "accent", "gold", "green"])
        .map(|(reading, tone)| {
          let BandReading { count, label, note } = reading;
          view! {
            <div role="listitem" data-tone=tone>
              <b class="md-mono">{count}</b>
              <span>{move || label.get()}</span>
              <i>{move || note.get()}</i>
            </div>
          }
        })
        .collect_view()}
    </div>
  }
}
