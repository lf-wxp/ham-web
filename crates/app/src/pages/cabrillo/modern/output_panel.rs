//! 生成器右栏输出屏：文件头（状态灯 / 文件名 / 状态 / `OUTPUT / 02`）与输出体。
//!
//! 未生成显示虚线文件骨架 + 三步 + 来源说明；已生成显示读数 + 带行号文本 + 脚注。
//! 只播报「未生成 / 已生成 · N 行」，不把逐帧追加的通联正文送入读屏播报队列。

use std::sync::Arc;

use ham_web_core::contest::CabrilloOutput;
use leptos::prelude::*;

use super::empty_output::CbEmptyOutput;
use super::labels::output_state_text;
use super::result_output::CbResultOutput;

#[component]
pub(super) fn CbOutputPanel(
  contest_id: RwSignal<String>,
  generated: RwSignal<Option<Arc<CabrilloOutput>>>,
) -> impl IntoView {
  view! {
    <div class="md-cb-output">
      <div class="md-cb-out-head">
        <span class="md-cb-out-file">
          <i
            class="md-cb-lamp"
            data-on=move || if generated.with(Option::is_some) { "1" } else { "0" }
            aria-hidden="true"
          ></i>
          <code>{move || format!("{}.cbr", contest_id.get())}</code>
        </span>
        <span
          class="md-cb-out-state"
          aria-live="polite"
          aria-atomic="true"
          data-on=move || if generated.with(Option::is_some) { "1" } else { "0" }
        >
          {move || generated.with(|g| {
            output_state_text(g.is_some(), g.as_deref().map_or(0, CabrilloOutput::line_count))
          })}
        </span>
        <span class="md-cb-out-tag md-mono">"OUTPUT / 02"</span>
      </div>
      <div id="cb-output" class="md-cb-out-body">
        {move || match generated.get() {
          Some(out) => view! { <CbResultOutput output=out /> }.into_any(),
          None => view! { <CbEmptyOutput /> }.into_any(),
        }}
      </div>
    </div>
  }
}
