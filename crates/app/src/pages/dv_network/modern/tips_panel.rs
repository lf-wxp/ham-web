//! 要点面板：序号 + 分组标签 + 原文（4 条数字族 / 5 条模拟族共用）。
//!
//! 正文来自 `tips`（经知识库词典）；标签只是呈现分组，不是筛选项或按钮。
//! 面板标题与口径由调用方给出（两族分开），脚注只保留「标签只是分组」的读图提示。
//! 复用共享 `ModernTipsPanel`：行结构与 `12-instrument.css` 的仪器要点排版一致。

use leptos::prelude::*;

use super::panel_foot::PanelFoot;
use super::tips_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernTipsPanel, TipsPanelClasses};
use crate::ui::TextValue;

#[component]
pub(super) fn TipsPanel(
  /// 面板专属类（`md-dvn-tips-panel` 加数字 / 模拟一族的色调类）。
  panel_class: &'static str,
  /// 面板标题词条。
  title_key: &'static str,
  /// 面板口径里的族名词条。
  group_key: &'static str,
  tips: &'static [&'static str],
  tag_keys: &'static [&'static str],
) -> impl IntoView {
  let classes = TipsPanelClasses {
    panel: panel_class,
    list: "md-dvn-tips",
    row: "md-dvn-tip",
    number: "md-dvn-tip-no md-mono",
    tag: "md-dvn-tip-tag",
    text: "md-dvn-tip-text",
  };
  let count = tips.len();

  view! {
    <ModernTipsPanel
      classes=classes
      tips=tips
      tag_keys=tag_keys
      title=TextValue::i18n(title_key)
      meta=TextValue::from(Signal::derive(move || tips_meta_text(group_key, count)))
    >
      <PanelFoot>{move || t("knowledge.dvn-tips-foot")}</PanelFoot>
    </ModernTipsPanel>
  }
}
