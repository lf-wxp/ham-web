//! 现代风的 QSL 状态徽标：四色档位映射到 `ui::Badge` 的四档语气。
//!
//! 状态推导与文案仍走 `ham_web_core::qsl_status` 与 `super::qsl_badge` 的唯一实现，
//! 这里只换外观 —— 像素风是实心底四色块，现代风是 24px 描边小标签（设计板 `F.tag`）。

use ham_web_core::qsl_status::{QslStatus, QslTone};
use leptos::prelude::*;

use crate::ui::{Badge, BadgeTone};

use super::super::qsl_badge::{status_label, via_label};

/// 语义档位 → 现代风徽标语气（蓝 = 电子确认，橙 = 已寄出，绿 = 纸质已收）。
fn tone_of(tone: QslTone) -> BadgeTone {
  match tone {
    QslTone::Muted => BadgeTone::Neutral,
    QslTone::Amber => BadgeTone::Accent,
    QslTone::Sky => BadgeTone::Blue,
    QslTone::Emerald => BadgeTone::Green,
  }
}

/// QSL 状态徽标（四色档位 + 文案）。
#[component]
pub(super) fn ModernQslTag(status: QslStatus) -> impl IntoView {
  // 只有「已寄出」才附带方式后缀；确认状态下方式是无关信息。
  let via = match status {
    QslStatus::Sent(via) => Some(via),
    _ => None,
  };
  view! {
    <Badge tone=tone_of(status.tone())>
      // 文案（含寄出方式）都在闭包里取：切语言时徽标跟着变，行本身不必重建。
      {move || {
        let label = status_label(status);
        match via {
          Some(via) => format!("{label}·{}", via_label(via)),
          None => label,
        }
      }}
    </Badge>
  }
}
