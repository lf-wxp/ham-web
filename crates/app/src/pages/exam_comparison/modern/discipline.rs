//! 数字口径面板：三条派生注释，只解释易错口径，不改写矩阵单元格的数字。
//! 码位取自 `SYSTEM_META`，CN / UK 的关键词经 [`EmphasisSentence`] 加粗，语序由译文自己决定。

use leptos::prelude::*;

use super::SYSTEM_META;
use super::emphasis::EmphasisSentence;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

/// 三条注释（与 `SYSTEM_META` 同序）：`(正文词条, 强调词词条)`；US 无强调词。
const RULES: [(&str, Option<&str>); 3] = [
  (
    "knowledge.exam-comparison-rule-cn",
    Some("knowledge.exam-comparison-rule-cn-em"),
  ),
  ("knowledge.exam-comparison-rule-us", None),
  (
    "knowledge.exam-comparison-rule-uk",
    Some("knowledge.exam-comparison-rule-uk-em"),
  ),
];

#[component]
pub(super) fn DisciplinePanel() -> impl IntoView {
  view! {
    <ModernPanel
      class="md-ec-discipline"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.exam-comparison-discipline-panel")
      meta=TextValue::i18n("knowledge.exam-comparison-discipline-meta")
    >
      <div class="md-ec-discipline-grid">
        {SYSTEM_META
          .iter()
          .zip(RULES.iter())
          .map(|(meta, &(text_key, emphasis_key))| {
            let body = match emphasis_key {
              Some(emphasis_key) => {
                view! {
                  <EmphasisSentence
                    text_key=text_key
                    emphasis_key=emphasis_key
                  />
                }
                  .into_any()
              }
              None => view! { {move || t(text_key)} }.into_any(),
            };
            view! {
              <div class="md-ec-rule">
                <span class="md-ec-rule-code md-mono">{meta.code}</span>
                <p>{body}</p>
              </div>
            }
          })
          .collect_view()}
      </div>
      <p class="md-ec-discipline-note">
        {move || t("knowledge.exam-comparison-discipline-note")}
      </p>
    </ModernPanel>
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn rules_line_up_with_system_meta() {
    assert_eq!(
      RULES.len(),
      SYSTEM_META.len(),
      "三条数字口径必须与三套体系一一对应"
    );
    let pairs: Vec<(&str, bool)> = SYSTEM_META
      .iter()
      .zip(RULES.iter())
      .map(|(meta, (_, emphasis))| (meta.code, emphasis.is_some()))
      .collect();
    assert_eq!(
      pairs,
      [("CN", true), ("US", false), ("UK", true)],
      "口径顺序按 CN / US / UK，且只有 CN / UK 带强调词"
    );
  }
}
