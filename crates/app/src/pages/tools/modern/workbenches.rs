//! C2 工作台入口（设计板「C2 / 多面板工作台」）：四条独立路由，不嵌在 `/tools` 内。
//!
//! 标题取注册表（走词典拉取），形态说明按路由登记；数量与链接都来自
//! [`TOOL_WORKBENCHES`] + 注册表，页面不写死路径或读数。

use leptos::prelude::*;

use super::super::tools_page::TOOL_WORKBENCHES;
use crate::i18n::{t, tp};
use crate::kit_modern::ModernActionTile;

/// 每个工作台一行说明（与 `TOOL_WORKBENCHES` 一一对应）。
const WORKBENCH_NOTES: &[&str] = &[
  "tools.workbench-nec-note",
  "tools.workbench-smith-note",
  "tools.workbench-waveform-note",
  "tools.workbench-sdr-note",
];

#[component]
pub(super) fn ToolWorkbenches() -> impl IntoView {
  let n = TOOL_WORKBENCHES.len();
  view! {
    <section class="md-panel md-panel-flush" aria-labelledby="tool-workbenches-title">
      <h2 id="tool-workbenches-title" class="md-section-title">
        <span>{move || t("tools.workbenches")}</span>
        <span class="md-label md-card-meta">
          {move || tp("tools.workbench-count", n, &[&n.to_string()])}
        </span>
      </h2>
      <div class="p-4">
        <p class="md-muted md-sm">{move || t("tools.workbenches-note")}</p>
        <div class="mt-4 grid gap-2 sm:grid-cols-2">
          {TOOL_WORKBENCHES
            .iter()
            .take(WORKBENCH_NOTES.len())
            .zip(WORKBENCH_NOTES.iter())
            .enumerate()
            .map(|(i, (path, note))| {
              let path = *path;
              let note = *note;
              let title = ham_web_core::registry::MODULES
                .iter()
                .find(|m| m.path == path)
                .map(|m| m.title)
                .unwrap_or(path);
              view! {
                <ModernActionTile
                  index=i
                  title=Signal::derive(move || crate::data::core_text_tracked(title))
                  note=Signal::derive(move || t(note))
                  href=Signal::derive(move || path.to_owned())
                  kicker=Signal::derive(move || t("tools.tier-c2"))
                />
              }
            })
            .collect_view()}
        </div>
      </div>
    </section>
  }
}

#[cfg(test)]
mod tests {
  use super::{TOOL_WORKBENCHES, WORKBENCH_NOTES};

  #[test]
  fn every_workbench_has_a_note_and_a_registry_title() {
    // 说明与路由靠 `.zip` 一一配对，长度不等会静默截断：这份对应由这里守住，
    // 磁贴标题从注册表取，查不到时退回裸路径 —— 那份退回也一并钉死在这里。
    assert_eq!(
      WORKBENCH_NOTES.len(),
      TOOL_WORKBENCHES.len(),
      "工作台路由与说明应一一对应"
    );
    for path in TOOL_WORKBENCHES {
      assert!(
        ham_web_core::registry::MODULES
          .iter()
          .any(|m| m.path == *path),
        "工作台 {path} 没有在注册表登记，磁贴标题会退回裸路径",
      );
    }
  }
}
