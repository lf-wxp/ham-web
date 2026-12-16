//! 计算台页头：眉标 + 标题 + 英文名 + 计数 + 副标题 + 作用域说明 + 右侧台面读数板。
//!
//! 复用 `ModernPageHead`（结构契约：`data-page-head` / h1 / 副标题），右侧读数板放在
//! `actions` 槽、作用域说明放在 `children` 槽；视觉取值由 `24-tools.css` 的
//! `.md-tools-page .md-page-head*` 分支收紧到设计板。

use leptos::prelude::*;

use super::super::tool_groups::TOOL_GROUPS;
use super::super::tools_page::TOOL_NAV;
use super::plate::ToolsPlate;
use crate::i18n::{t, tf, tp};
use crate::kit_modern::ModernPageHead;
use crate::ui::TextValue;

#[component]
pub(super) fn ToolsHead() -> impl IntoView {
  let total = TOOL_NAV.len();
  let groups = TOOL_GROUPS.len();
  let subtitle_s = total.to_string();

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("tools.deck-kicker")
      title=Signal::derive(move || t("shell.calculators"))
      subtitle=Signal::derive(move || tf("tools.deck-subtitle", &[&subtitle_s]))
      badge=ViewFn::from(move || {
        let total_s = total.to_string();
        let groups_s = groups.to_string();
        view! {
          <span class="md-tools-title-en">{move || t("tools.deck-title-en")}</span>
          <span class="md-tools-head-count">
            {move || {
              tf(
                "common.pair",
                &[
                  &tp("tools.deck-n-stations", total, &[&total_s]),
                  &tp("common.group-count", groups, &[&groups_s]),
                ],
              )
            }}
          </span>
        }
      })
      actions=ViewFn::from(|| view! { <ToolsPlate /> })
    >
      <p class="md-tools-scope">
        {move || t("tools.deck-scope-before")}
        <a href="/waveform-lab">{move || t("tools.waveform-lab")}</a>
        {move || t("tools.deck-scope-after")}
      </p>
    </ModernPageHead>
  }
}
