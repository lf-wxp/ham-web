//! 页头：眉标 `REFERENCE / DIRECTION FINDING` + 30px 标题 + 猎狐后缀 + 3 组派生计数 +
//! 副标题 + 范围说明（含三个分工链接）；右栏是 300px 方位盘与两枚频段键。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `124-ardf.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的 `STATIC · 编译期` / `SIG · TOOLS` /
//! `LOCAL · 本地计算` 签名徽标按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::dial::ArdfDial;
use super::labels::{
  band_count_text, concept_count_text, related_label, related_links, row_count_text,
  scope_link_parts,
};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn ArdfHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(concept_count_text),
    Signal::derive(band_count_text),
    Signal::derive(row_count_text),
  ];
  let side = ViewFn::from(|| view! { <ArdfDial /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-ardf-count md-mono",
        side: "md-ardf-head-side",
      }
      kicker=TextValue::i18n("knowledge.ardf-kicker")
      title=Signal::derive(move || t("shell.ardf-title"))
      subtitle=Signal::derive(move || t("knowledge.amateur-radio-direction-finding"))
      suffix=InstrumentSuffix {
        class: "md-ardf-title-en",
        text: Signal::derive(move || t("knowledge.ardf-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-ardf-scope">
        <span>{move || t("knowledge.ardf-scope")}</span>
        " "
        {move || {
          let parts = scope_link_parts();
          let links = related_links();
          let mut nodes: Vec<AnyView> = Vec::new();
          for (index, part) in parts.into_iter().enumerate() {
            if !part.is_empty() {
              nodes.push(view! { {part} }.into_any());
            }
            if let Some(&(href, label)) = links.get(index) {
              nodes
                .push(
                  view! {
                    <a href=href>{move || related_label(label)}</a>
                  }
                    .into_any(),
                );
            }
          }
          nodes
        }}
      </p>
    </ModernInstrumentHead>
  }
}
