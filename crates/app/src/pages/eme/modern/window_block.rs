use ham_web_core::moon::Window;
use leptos::prelude::*;

use super::time_axis::TimeAxis;
use super::window_item::EmeWindowItem;
use crate::i18n::t;

/// 两类窗口的内容结构相同，只有标识、颜色与标题不同。
pub(super) fn window_block(list: &[Window], now: f64, mutual: bool) -> impl IntoView + use<> {
  let (class, slot, kind, title, chip) = if mutual {
    (
      "md-eme-window-block md-eme-window-block--mutual",
      "eme-windows-mutual",
      "mutual",
      t("radio.eme-windows-mutual"),
      "A · B",
    )
  } else {
    (
      "md-eme-window-block",
      "eme-windows-mine",
      "mine",
      t("radio.eme-windows-mine"),
      "A",
    )
  };
  let body = if list.is_empty() {
    view! {
      <p class="md-eme-window-none" data-slot=slot>{t("radio.eme-windows-none")}</p>
    }
    .into_any()
  } else {
    let items = list
      .iter()
      .map(|&window| {
        view! { <EmeWindowItem kind=kind now=now window=window /> }
      })
      .collect_view();
    view! {
      <ol class="md-eme-window-list" data-slot=slot>{items}</ol>
      <TimeAxis class="md-eme-window-axis md-mono" />
    }
    .into_any()
  };

  view! {
    <div class=class>
      <div class="md-eme-window-head">
        <span>{title}</span>
        <span class="md-mono">{chip}</span>
      </div>
      {body}
    </div>
  }
}
