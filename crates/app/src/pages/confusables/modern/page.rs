//! 现代风易混淆概念辨析页：页头 + 速查/练习两个常驻面板 + 回看定位与高亮。
//!
//! 页面壳只持三份瞬态状态：当前模式（`reference` / `quiz`）、索引当前行与回看高亮组。
//! 练习进度在 `ConfusablesQuiz` 内部，由常驻的 `TabsPanel` 保住；换模式不丢本轮。

use std::time::Duration;

use ham_web_core::confusables::{CONFUSABLE_QUIZ, CONFUSABLES};
use leptos::ev;
use leptos::prelude::*;

use super::index::ConfusablesIndex;
use super::manual::ConfusablesManual;
use super::quiz::ConfusablesQuiz;
use super::{
  clear_group_hash, focus_group, hash_group_index, scroll_to_group, summary_text, total_concepts,
};
use crate::after_paint::after_next_paint;
use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, Tabs, TabsList, TabsPanel, TabsTrigger, TextValue};

/// 回看高亮的持续时间（与设计板一致：2s 后恢复常规底色）。
const HIGHLIGHT_MS: u64 = 2000;

#[component]
pub(crate) fn ModernConfusables() -> impl IntoView {
  let group_count = CONFUSABLES.len();
  let concept_count = total_concepts();
  let quiz_count = CONFUSABLE_QUIZ.len();

  let mode = RwSignal::new("reference".to_owned());
  // 初次进入若带组锚点（深链 / 刷新），当前行与首次滚动都从同一份 hash 派生。
  let initial_group = hash_group_index();
  let active_index = RwSignal::new(initial_group.unwrap_or(0));
  // URL hash 指向的组（索引跳转的轨道 / 洗底）；与回看的 2s `data-highlight` 分开两套来源。
  // Chromium 在 `history.replaceState` 去掉 hash 后不会刷新 `:target` 匹配，因此高亮不依赖
  // `:target` 伪类，而是由这份状态显式落到 `data-target`。
  let hash_index = RwSignal::new(initial_group);
  let highlight_index = RwSignal::new(None::<usize>);
  let highlight_timer: StoredValue<Option<TimeoutHandle>> = StoredValue::new(None);
  if let Some(index) = initial_group {
    after_next_paint(move || scroll_to_group(index));
  }

  let clear_timer = move || {
    if let Some(handle) = highlight_timer.get_value() {
      handle.clear();
    }
    highlight_timer.set_value(None);
  };
  let clear_highlight = move || {
    clear_timer();
    highlight_index.set(None);
  };

  // 浏览器前进 / 后退改 hash 时，索引当前行与目标组高亮跟着走。
  let hash_listener = window_event_listener(ev::hashchange, move |_| {
    let mapped = hash_group_index();
    hash_index.set(mapped);
    active_index.set(mapped.unwrap_or(0));
  });
  on_cleanup(move || {
    hash_listener.remove();
  });

  // 索引是锚点目录：只更新当前行并清掉「当前回看」瞬态高亮，不改变组集合。
  let on_jump = Callback::new(move |index: usize| {
    active_index.set(index);
    hash_index.set(Some(index));
    clear_highlight();
  });

  // 答后「回看辨析表」：切到速查 → 下一帧聚焦并滚到关联组 → 组头显示「当前回看」2s。
  let on_review = Callback::new(move |index: usize| {
    mode.set("reference".to_owned());
    active_index.set(index);
    // 清掉索引跳转留下的旧组 hash 与目标高亮，避免旧组与新回看高亮同时生效或在 2s 后残留。
    clear_group_hash();
    hash_index.set(None);
    clear_timer();
    highlight_index.set(Some(index));
    match set_timeout_with_handle(
      move || {
        let _ = highlight_index.try_set(None);
      },
      Duration::from_millis(HIGHLIGHT_MS),
    ) {
      Ok(handle) => highlight_timer.set_value(Some(handle)),
      Err(_) => {
        highlight_timer.set_value(None);
        highlight_index.set(None);
      }
    }
    after_next_paint(move || {
      // 先聚焦目标组（`tabindex="-1"`）再滚动，聚焦可能带来的滚动由后面的锚点滚动纠正。
      focus_group(index);
      scroll_to_group(index);
    });
  });
  on_cleanup(move || {
    clear_timer();
  });

  let badge = ViewFn::from(move || {
    view! {
      <span class="md-conf-count md-mono">
        {move || summary_text(group_count, concept_count, quiz_count)}
      </span>
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-conf-head-side">
        <Badge class="md-conf-static">{move || t("exam.confusables-static-tag")}</Badge>
        <TabsList
          segmented=true
          class="md-conf-mode"
          aria_label=TextValue::i18n("exam.confusables-mode-aria")
        >
          <TabsTrigger value="reference">{move || t("exam.reference")}</TabsTrigger>
          <TabsTrigger value="quiz">{move || t("exam.quiz")}</TabsTrigger>
        </TabsList>
      </div>
    }
  });

  view! {
    <div class="md-root">
      <Tabs
        value=Signal::derive(move || mode.get())
        on_change=Callback::new(move |value: String| mode.set(value))
      >
        <div class="md-page md-conf">
          <ModernPageHead
            kicker=TextValue::i18n("exam.confusables-kicker")
            title=Signal::derive(move || t("exam.confusing-concepts-explained"))
            subtitle=Signal::derive(move || {
              if mode.get() == "quiz" {
                t("exam.active-recall-judge-true")
              } else {
                t("exam.the-most-easily-mixed")
              }
            })
            badge=badge
            actions=actions
          />

          <TabsPanel value="reference" class="md-conf-panel md-conf-reference">
            <div class="md-conf-grid">
              <ConfusablesIndex
                active=Signal::derive(move || active_index.get())
                on_jump=on_jump
              />
              <ConfusablesManual
                highlight=Signal::derive(move || highlight_index.get())
                target=Signal::derive(move || hash_index.get())
              />
            </div>
          </TabsPanel>

          <TabsPanel value="quiz" class="md-conf-panel md-conf-quiz">
            <ConfusablesQuiz on_review=on_review />
          </TabsPanel>
        </div>
      </Tabs>
    </div>
  }
}
