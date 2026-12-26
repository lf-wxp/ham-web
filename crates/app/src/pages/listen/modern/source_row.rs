//! 题源行：题源 / SOURCE 标签 + 5 个题源 Chip + 随机顺序开关（题源与随机在接收机顶部）。
//!
//! Chip 值用序列化写法（`a` / `b` / `c` / `mistakes` / `bookmarks`），显示文案按语言取；
//! 切换由 [`ListenState::select_source`] 写设置，副作用统一在状态里重新载题。

use ham_web_core::listen::Source;
use leptos::prelude::*;

use super::ListenState;
use super::labels::{source_label, switch_state};
use crate::i18n::t;
use crate::ui::{Chip, ChipGroup, Switch};

#[component]
pub(super) fn ListenSourceRow(state: ListenState) -> impl IntoView {
  view! {
    <div class="md-listen-source">
      <span class="md-label md-listen-source-label">{move || t("exam.listen-source")}</span>
      <ChipGroup
        class="md-listen-chips gap-1.5"
        value=Signal::derive(move || state.settings.with(|s| s.source.as_str().to_owned()))
        on_change=Callback::new(move |v: String| {
          if let Some(source) = Source::ALL.into_iter().find(|s| s.as_str() == v) {
            state.select_source.run(source);
          }
        })
        aria_label=Signal::derive(move || t("exam.question-source"))
      >
        {Source::ALL
          .into_iter()
          .map(|source| {
            view! {
              <Chip value=source.as_str().to_owned()>
                {move || source_label(source)}
              </Chip>
            }
          })
          .collect_view()}
      </ChipGroup>
      <div class="md-listen-shuffle">
        <span class="md-label">{move || t("exam.shuffle")}</span>
        <Switch
          checked=Signal::derive(move || state.settings.with(|s| s.shuffle))
          on_change=Callback::new(move |on: bool| state.set_shuffle.run(on))
          aria_label=Signal::derive(move || t("exam.shuffle"))
        />
        <span class="md-listen-switch-state">
          {move || switch_state(state.settings.with(|s| s.shuffle))}
        </span>
      </div>
    </div>
  }
}
