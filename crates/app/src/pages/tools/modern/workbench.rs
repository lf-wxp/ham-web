//! 独立工作台（C2）的说明词条与标题查询。
//!
//! 目录第 06 组与页尾「专用工作台」面板读同一份清单；标题取注册表（走词典拉取），
//! 形态说明按路由登记。两处入口不各抄一份路径或说明。

/// 每个工作台一句形态说明（与 [`TOOL_WORKBENCHES`] 一一对应）。
pub(super) const WORKBENCH_NOTES: &[&str] = &[
  "tools.workbench-nec-note",
  "tools.workbench-smith-note",
  "tools.workbench-waveform-note",
  "tools.workbench-sdr-note",
];

/// 工作台在注册表里的标题原文；未登记时退回裸路径（单测守着不会发生）。
pub(super) fn workbench_title(path: &'static str) -> &'static str {
  ham_web_core::registry::MODULES
    .iter()
    .find(|m| m.path == path)
    .map(|m| m.title)
    .unwrap_or(path)
}

#[cfg(test)]
mod tests {
  use super::super::super::tools_page::TOOL_WORKBENCHES;
  use super::WORKBENCH_NOTES;

  #[test]
  fn every_workbench_has_a_note_and_a_registry_title() {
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
        "工作台 {path} 没有在注册表登记，标题会退回裸路径",
      );
    }
  }
}
