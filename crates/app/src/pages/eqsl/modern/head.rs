//! 页头：眉标 `OPERATING / QSL CONFIRMATION` + 标题 + 副标题（`CONFIRMATION DESK · …`）+
//! 范围说明；右栏是四枚计数标签（`4 服务` / `6 步链路` / `5 字段` / `8 条说明`，全部由
//! core 集合长度派生）。
//!
//! 页头骨架走共享 `ModernInstrumentHead`（计数由右栏标签承接，标题行不再重复计数）；
//! 视觉取值由 `122-eqsl.css` 收紧到设计板，共享网格页头规则在 `09-page-head.css`。
//! 设计板的签名徽标（如 `STATIC · 编译期`）与设计期说明不进产品页。

use leptos::prelude::*;

use super::labels::{field_count_text, note_count_text, service_count_text, step_count_text};
use crate::i18n::t;
use crate::kit_modern::{InstrumentCounts, InstrumentHeadClasses, ModernInstrumentHead};
use crate::ui::{Badge, BadgeTone, TextValue};

#[component]
pub(super) fn EqslHead() -> impl IntoView {
  // 计数行走 None 不渲染；count 类名是 `InstrumentHeadClasses` 的必填项，传已登记的等宽类即可。
  let side = ViewFn::from(|| {
    view! {
      <Badge tone=BadgeTone::Accent>{move || service_count_text()}</Badge>
      <Badge tone=BadgeTone::Blue>{move || step_count_text()}</Badge>
      <Badge tone=BadgeTone::Green>{move || field_count_text()}</Badge>
      <Badge tone=BadgeTone::Warn>{move || note_count_text()}</Badge>
    }
  });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-mono",
        side: "md-eqsl-head-side",
      }
      kicker=TextValue::i18n("knowledge.eqsl-kicker")
      title=Signal::derive(move || t("shell.eqsl"))
      subtitle=Signal::derive(move || t("knowledge.eqsl-sub"))
      counts=InstrumentCounts::None
      side=side
    >
      <p class="md-eqsl-scope">{move || t("knowledge.eqsl-scope")}</p>
    </ModernInstrumentHead>
  }
}
