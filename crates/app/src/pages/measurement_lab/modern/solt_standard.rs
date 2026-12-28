//! 02 校准台主体：左标准件卡（STEP 01 / 04 / 连接件字形 / 放大字母 / 中文名 / EN）+
//! 右说明卡（整段原文 / 读法键 / 4 格进度 / 循环提示 / `下一步`）。
//!
//! 当前步由 `step` 信号驱动；文字逐项用响应式闭包更新，`下一步` 按钮与进度点节点不重建，
//! 键盘焦点留在按钮上。原文经 `kt_tracked` 走知识库词典。

use ham_web_core::meters::{SOLT_STEP_META, SOLT_STEPS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::labels::{solt_loop_text, solt_step_key_key};
use super::solt_glyph::MlabSoltGlyph;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::{Button, Size, Variant};

#[component]
pub(super) fn MlabSoltStandard(step: RwSignal<usize>) -> impl IntoView {
  let total = SOLT_STEPS.len();
  let current = move || step.get().min(total.saturating_sub(1));
  let step_at = move || SOLT_STEPS.get(current()).copied().unwrap_or(SOLT_STEPS[0]);
  let meta_at = move || {
    SOLT_STEP_META
      .get(current())
      .copied()
      .unwrap_or(SOLT_STEP_META[0])
  };
  let total_text = format!("{total:02}");
  let dots = (0..total)
    .map(|index| {
      view! { <i data-on=move || (current() == index).then_some("1")></i> }
    })
    .collect_view();

  view! {
    <div class="md-mlab-solt-body">
      <div class="md-mlab-standard" data-tone="gold">
        <span class="md-mlab-standard-step md-mono">
          {move || format!("STEP {} / {}", format_ordinal(current()), total_text)}
        </span>
        <span class="md-mlab-standard-glyph">
          <MlabSoltGlyph kind=Signal::derive(move || meta_at().glyph.to_owned()) />
        </span>
        <b class="md-mlab-standard-letter md-mono" aria-hidden="true">
          {move || meta_at().letter}
        </b>
        <h3 class="md-mlab-standard-name">{move || kt_tracked(step_at().0)}</h3>
        <i class="md-mono">{move || meta_at().en}</i>
      </div>
      <div class="md-mlab-standard-main">
        <p class="md-mlab-standard-desc">{move || kt_tracked(step_at().1)}</p>
        <div class="md-mlab-standard-key md-mono">
          {move || t(solt_step_key_key(meta_at().glyph))}
        </div>
        <div class="md-mlab-standard-controls">
          <span class="md-mlab-dots" aria-hidden="true">{dots}</span>
          <span class="md-mlab-standard-hint">{move || solt_loop_text()}</span>
          <Button
            variant=Variant::Outline
            size=Size::Sm
            on_click=Callback::new(move |()| {
              step.update(|s| *s = (*s + 1) % total);
            })
          >
            {move || t("measurement.solt-next")}
          </Button>
        </div>
      </div>
    </div>
  }
}
