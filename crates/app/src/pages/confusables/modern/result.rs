//! 练习完成态：大分数 + 正确 / 错误 / 共 19 题 + 「再来一轮」。
//!
//! 最后一题点「查看结果」后替换 DRILL 面板；SESSION 面板留在右栏（窄屏在上方），
//! 保留 19 段进度轨。不新增「查看错题 / 分享 / 重练错题」这类不在数据边界里的入口。
//!
//! 仍走 `ModernPanel`：完成态是本页顶级分区，标题用 `H2`；视觉上把仪器头改成
//! 分数卡式标题（无底部分隔线、18px 字重），正文只放读数与 CTA。

use ham_web_core::confusables::QuizTally;
use leptos::prelude::*;
use wasm_bindgen::JsCast;

use crate::i18n::{t, tp};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::{Button, TextValue, Variant};
use crate::util::document;

/// 完成面板标题 id：`ModernPanel` 的 `title_id` 与挂载聚焦共用，改名不会静默断链。
const RESULT_TITLE_ID: &str = "conf-result-title";

#[component]
pub(super) fn ConfusablesResult(
  total: usize,
  tallied: Memo<QuizTally>,
  on_restart: Callback<()>,
) -> impl IntoView {
  let counts = Signal::derive(move || {
    let tally = tallied.get();
    let total_text = total.to_string();
    format!(
      "{} {} · {} {} · {}",
      t("exam.correct-label"),
      tally.correct,
      t("exam.wrong-label"),
      tally.wrong,
      tp("common.questions-total", total, &[&total_text])
    )
  });

  // 完成面板刚挂载时把焦点送到标题，读屏能立即听到「练习完成」与分数。
  Effect::new(move |_| {
    request_animation_frame(move || {
      if let Some(el) = document().get_element_by_id(RESULT_TITLE_ID)
        && let Ok(el) = el.dyn_into::<web_sys::HtmlElement>()
      {
        let _ = el.focus();
      }
    });
  });

  view! {
    <ModernPanel
      class="md-conf-result"
      flush=true
      title_tag=PanelTitleTag::H2
      title_id=RESULT_TITLE_ID
      title_tabindex="-1"
      title=TextValue::i18n("exam.practice-complete")
    >
      <div class="md-conf-result-body">
        <div class="md-conf-result-score md-mono">
          <span>{move || tallied.get().correct}</span>
          <span class="md-conf-result-total">{format!(" / {total}")}</span>
        </div>
        <p class="md-conf-result-counts">{move || counts.get()}</p>
        <Button
          variant=Variant::Default
          arrow=true
          on_click=Callback::new(move |()| on_restart.run(()))
        >
          {move || t("exam.another-round")}
        </Button>
      </div>
    </ModernPanel>
  }
}
