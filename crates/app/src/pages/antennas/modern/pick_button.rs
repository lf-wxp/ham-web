//! 用途索引里的一个跳转按钮：型式名 + 缩写；点击跳到对应卡片并高亮 1.6s。

use ham_web_core::antennas::AntennaType;
use leptos::prelude::*;

use super::jump_aria_text;
use crate::data::kt_tracked;
use crate::ui::{Button, Size, TextValue, Variant};

#[component]
pub(super) fn PickButton(
  entry: &'static AntennaType,
  jump: Callback<&'static str>,
) -> impl IntoView {
  let abbr = entry.abbr;
  view! {
    <Button
      variant=Variant::Outline
      size=Size::Compact
      aria_label=TextValue::from(Signal::derive(move || {
        jump_aria_text(&kt_tracked(entry.name), abbr)
      }))
      on_click=Callback::new(move |_| jump.run(abbr))
    >
      <span>{move || kt_tracked(entry.name)}</span>
      <i class="md-an-pick-abbr md-mono">{abbr}</i>
    </Button>
  }
}
