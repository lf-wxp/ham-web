//! `notes_view`：从 `mod.rs` 拆出的视图构造函数（一个组件一个文件）。

use ham_web_core::bands::Note;
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::{t, tf};
use crate::ui::Tooltip;

/// 备注单元格：多条备注之间按语言用共享分隔词条（zh「、」/ en、es ", "）连接。
pub(super) fn notes_view(notes: &'static [Note], jump: Callback<&'static str>) -> impl IntoView {
  notes
    .iter()
    .enumerate()
    .map(|(i, note)| {
      let sep = (i > 0)
        .then(|| view! { <span class="text-muted-foreground/60">{move || t("knowledge.qcode-alias-sep")}</span> });
      let body = match *note {
        Note::Text(t) => view! { <span>{move || kt_tracked(t)}</span> }.into_any(),
        Note::Ref(code) => view! {
          <Tooltip label=Signal::derive(move || tf("common.view-footnote", &[(code)]))>
            // `md-footnote` 只给现代风补命中区（触屏下用伪元素撑到 44，见 `kit.css`）：
            // 这类引用是行内小字，靠内距放大命中区会把整行行高顶开。
            // 类名必须按皮肤派发 —— 写死会把 `md-*` 漏进像素风 DOM（双风格隔离用例会红）。
            <button
              type="button"
              class=crate::cn::cn(&[
                crate::kit::footnote_class(),
                "font-mono text-xp-text underline underline-offset-2 hover:text-xp-text",
              ])
              aria-label=Signal::derive(move || tf("common.view-footnote", &[(code)]))
              on:click=move |_| jump.run(code)
            >
              {code}
            </button>
          </Tooltip>
        }
        .into_any(),
      };
      view! { {sep} {body} }
    })
    .collect_view()
}
