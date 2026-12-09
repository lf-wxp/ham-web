//! `.nec` 文本的导入 / 导出面板（默认折叠）。
//!
//! 解析与序列化都在核心（`ham_web_core::nec`），这里只管收字、发字。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::ModernPanel;
use crate::ui::{Button, Size, Textarea, Variant};

/// 导入 / 导出面板。导入解析失败的原因由页面写进提示（这里不猜）。
#[component]
pub(super) fn ImportExportSection(
  nec_text: RwSignal<String>,
  on_import: Callback<(), ()>,
  on_export: Callback<(), ()>,
) -> impl IntoView {
  if crate::kit::is_modern_at_mount() {
    let open = RwSignal::new(false);
    let body = "nec-import-body";
    return view! {
      <ModernPanel
        id="nec-import"
        title=Signal::derive(move || t("tools.nec-import-export"))
        meta=Signal::derive(move || t("tools.nec-import-meta"))
        actions=ViewFn::from(move || {
          view! {
            <Button
              variant=Variant::Ghost
              size=Size::Sm
              aria_expanded=Signal::derive(move || open.get())
              aria_controls=body
              on_click=Callback::new(move |_| open.update(|v| *v = !*v))
            >
              {move || {
                if open.get() {
                  t("log.show-less")
                } else {
                  t("tools.nec-expand")
                }
              }}
            </Button>
          }
        })
      >
        <div id=body class="flex flex-col gap-2.5">
          <p class="md-muted text-xs">
            {move || t("tools.nec-import-export-note")}
          </p>
          <Show when=move || open.get()>
            <Textarea
              value=nec_text
              on_change=Callback::new(move |v: String| nec_text.set(v))
              placeholder=Signal::derive(move || t("tools.nec-paste-nec-here"))
              aria_label=Signal::derive(move || t("tools.nec-paste-nec-here"))
              rows=8u32
              class="font-mono text-xs"
            />
            <div class="flex flex-wrap gap-2">
              <Button
                variant=Variant::Outline
                size=Size::Sm
                on_click=Callback::new(move |_| on_import.run(()))
              >
                {move || t("tools.nec-import")}
              </Button>
              <Button
                variant=Variant::Outline
                size=Size::Sm
                on_click=Callback::new(move |_| on_export.run(()))
              >
                {move || t("tools.nec-export-current")}
              </Button>
            </div>
          </Show>
        </div>
      </ModernPanel>
    }
    .into_any();
  }

  view! {
    <details class=crate::kit::card_class()>
      <summary class="cursor-pointer px-4 py-3 text-sm">
        {move || t("tools.nec-import-export")}
      </summary>
      <div class="space-y-2 px-4 pb-4">
        <Textarea
          value=nec_text
          on_change=Callback::new(move |v: String| nec_text.set(v))
          placeholder=Signal::derive(move || t("tools.nec-paste-nec-here"))
          aria_label=Signal::derive(move || t("tools.nec-paste-nec-here"))
          class="h-32 font-mono text-xs"
        />
        <div class="flex flex-wrap gap-2">
          <Button
            variant=Variant::Outline
            size=Size::Xs
            on_click=Callback::new(move |_| on_import.run(()))
          >
            {move || t("tools.nec-import")}
          </Button>
          <Button
            variant=Variant::Outline
            size=Size::Xs
            on_click=Callback::new(move |_| on_export.run(()))
          >
            {move || t("tools.nec-export-current")}
          </Button>
        </div>
      </div>
    </details>
  }
  .into_any()
}
