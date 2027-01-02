//! 页头：眉标 `OPERATING / MAIDENHEAD GRID` + 30px 标题 + 等宽后缀 `GRID LOCATOR` +
//! 2 组派生计数（`4 级 · 3 条说明`）+ 副标题 + 范围说明（含 `/grid-map` 与 `/tools` 两个入口）；
//! 右栏是 360px 的 4 级层级索引卡。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `129-grid.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标（`STATIC · 编译期` / `SIG · MAP`）
//! 与页尾外壳说明按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::head_index::GrHeadIndex;
use super::labels::{level_count_text, note_count_text, scope_parts, tools_link_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn GrHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(level_count_text),
    Signal::derive(note_count_text),
  ];
  let side = ViewFn::from(|| view! { <GrHeadIndex /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-gr-count md-mono",
        side: "md-gr-head-side",
      }
      kicker=TextValue::i18n("knowledge.gr-kicker")
      title=Signal::derive(move || t("radio.maidenhead-grid-locator"))
      subtitle=Signal::derive(move || t("radio.grid-levels-precision-uses"))
      suffix=InstrumentSuffix {
        class: "md-gr-title-en",
        text: Signal::derive(move || t("knowledge.gr-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-gr-head-main">
        <p class="md-gr-scope">
          {move || {
            let parts = scope_parts();
            let links = [
              ("/grid-map", t("shell.grid-map")),
              ("/tools", tools_link_text()),
            ];
            let mut nodes: Vec<AnyView> = Vec::new();
            for (index, part) in parts.into_iter().enumerate() {
              if !part.is_empty() {
                nodes.push(view! { {part} }.into_any());
              }
              if let Some((href, label)) = links.get(index) {
                nodes.push(
                  view! { <a href=*href>{label.clone()}</a> }.into_any(),
                );
              }
            }
            nodes
          }}
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
