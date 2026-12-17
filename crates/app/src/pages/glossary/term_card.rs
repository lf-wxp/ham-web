use ham_web_core::glossary::GlossaryEntry;
use leptos::prelude::*;

use super::hits::HitMap;
use super::{browse_href, category_meta, is_countable};
use crate::i18n::{t, tf};
use crate::ui::Tooltip;

#[component]
pub(super) fn TermCard(
  entry: &'static GlossaryEntry,
  hits: RwSignal<HitMap>,
  banks_unavailable: RwSignal<bool>,
  on_jump: Callback<String>,
) -> impl IntoView {
  let (cat_name, cat_tone) = category_meta(entry.category_key());
  let term_class = if entry.term.is_ascii() {
    "font-mono text-base"
  } else {
    "text-base"
  };
  let abbr = entry.abbr.as_deref().filter(|a| *a != entry.term);
  let countable = is_countable(&entry.term);

  // 题库出现次数：由 `GlossaryView` 在首帧之后分批统计（见 `hits`），这里只读自己那一项。
  // 用 `Memo`：每统计完一批，60 张卡片里只有刚拿到结果的那几张会重绘底栏。
  let counts = Memo::new(move |_| {
    if !countable {
      return None;
    }
    hits.with(|m| m.get(entry.term.as_str()).cloned())
  });

  let footer = move || {
    if !countable {
      return None;
    }
    let label = |text: String| view! { <span>{text}</span> }.into_any();
    let body = match counts.get() {
      None if banks_unavailable.get() => label(t("knowledge.glossary-bank-unavailable")),
      None => label(t("knowledge.counting-occurrences-in-the")),
      Some(list) if list.iter().all(|(_, n)| *n == 0) => {
        label(t("knowledge.no-questions-in-the"))
      }
      Some(list) => view! {
        {label(t("knowledge.appears-in-the-bank"))}
        {list
          .into_iter()
          .filter(|(_, n)| *n > 0)
          .map(|(b, n)| {
            let tip = tf("common.view-questions-containing-in", &[&(b).to_string(), &(entry.term).to_string()]);
            view! {
              <Tooltip label=tip>
                <a
                  href=browse_href(b, &entry.term)
                  class="inline-flex items-center border px-2 py-0.5 transition-colors hover:bg-accent hover:text-foreground pointer-coarse:min-h-8"
                >
                  <span class="font-mono">{b.as_str()}</span>
                  {t("knowledge.class")}
                  <span class="tabular-nums">{n}</span>
                </a>
              </Tooltip>
            }
          })
          .collect_view()}
      }
      .into_any(),
    };
    Some(
      view! {
        <div class="mt-3 flex flex-wrap items-center gap-2 border-t border-dashed pt-3 text-xs text-muted-foreground">
          {body}
        </div>
      }
        .into_any(),
    )
  };

  view! {
    <article class=crate::kit::card_class_with("flex flex-col p-4 sm:p-5")>
      <div class="mb-2 flex flex-wrap items-center gap-2">
        <h2 class=term_class>{move || crate::data::kt_tracked(entry.term.as_str())}</h2>
        {abbr
          .map(|a| {
            view! {
              <span class="bg-muted px-2 py-0.5 font-mono text-xs text-foreground">{a}</span>
            }
          })}
        <span class=format!("ml-auto border-2 px-2 py-0.5 text-xs text-foreground {}", cat_tone.map_or("bg-muted", crate::tone::chip))>
          {move || crate::data::core_text_tracked(cat_name)}
        </span>
      </div>
      {entry.en.as_deref().map(|en| view! { <div class="mb-2 text-xs italic text-muted-foreground">{en}</div> })}
      <p class="text-sm leading-6 text-muted-foreground">{move || crate::data::kt_tracked(entry.desc.as_str())}</p>
      {(!entry.aliases.is_empty())
        .then(|| {
          view! { <div class="mt-2 text-xs text-muted-foreground">{move || t("knowledge.also-known-as")} {move || entry.aliases.iter().map(|a| crate::data::kt_tracked(a)).collect::<Vec<_>>().join("、")}</div> }
        })}
      {entry
        .see
        .as_deref()
        .map(|see| {
          view! {
            <div class="mt-2 text-xs text-muted-foreground">
              {move || t("knowledge.see-also")}
              <button
                type="button"
                class=crate::kit::link_class()
                on:click=move |_| on_jump.run(see.to_owned())
              >
                {see}
              </button>
            </div>
          }
        })}
      <div class="mt-auto">{footer}</div>
    </article>
  }
}
