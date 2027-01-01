//! 页头：眉标 `REFERENCE / QSL CARD` + 标题 + 3 组派生计数
//! （`4 必备 · 4 建议 · 8 项校样`）+ 副标题 + 读法与「看设计四关」跳转链接；
//! 右栏是装饰性校样章。
//!
//! 页头骨架走共享 `ModernInstrumentHead`（计数直接参与标题行弹性布局，窄屏折到下一行）；
//! 样式取值由 `123-qsl-card.css` 收紧到设计板，共享网格页头规则在 `09-page-head.css`。
//! 设计板的签名徽标（`STATIC · 编译期` / `SIG · TOOLS`）与设计期说明不进产品页。

use leptos::prelude::*;

use super::PASSES_ID;
use super::labels::{required_count_text, scope_text, tip_count_text, total_count_text};
use super::stamp::QslcStamp;
use crate::after_paint::is_plain_click;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, MIcon, ModernIcon, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn QslcHead(on_jump: Callback<&'static str>) -> impl IntoView {
  let groups = vec![
    Signal::derive(required_count_text),
    Signal::derive(tip_count_text),
    Signal::derive(total_count_text),
  ];
  let side = ViewFn::from(|| view! { <QslcStamp /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-qslc-count md-mono",
        side: "md-qslc-head-side",
      }
      kicker=TextValue::i18n("knowledge.qslc-kicker")
      title=Signal::derive(move || t("shell.qsl-card-design-reference"))
      subtitle=Signal::derive(move || t("log.essential-information-design-advice"))
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-qslc-scope">
        <span>{move || scope_text()}</span>
        <a
          class="md-qslc-jump-link"
          href=format!("#{PASSES_ID}")
          aria-controls=PASSES_ID
          on:click=move |ev| {
            if !is_plain_click(&ev) {
              return;
            }
            ev.prevent_default();
            on_jump.run(PASSES_ID);
          }
        >
          {move || t("knowledge.qslc-jump")}
          <ModernIcon kind=MIcon::ChevronRight class="md-qslc-jump-ico" />
        </a>
      </p>
    </ModernInstrumentHead>
  }
}
