//! 简语速查页（现代风）外壳：页头 → 查询条 → 词典 / 练习台双栏。

use ham_web_core::glossary::GlossaryEntry;
use ham_web_core::qcode::{SlangGroup, filter_indices, is_slang};
use leptos::prelude::*;
use leptos_router::hooks::use_query_map;

use crate::i18n::{t, tf};
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, BadgeTone, TextValue};

use super::dict_panel::DictPanel;
use super::drill::{Drill, DrillKind};
use super::query_bar::QueryBar;
use super::{DRILL, GROUP_ABBR, GROUP_PHRASE, GROUP_Q};

/// 简语速查（现代风）。
#[component]
pub(in crate::pages::qcode) fn ModernQCodePage(entries: &'static [GlossaryEntry]) -> impl IntoView {
  let query = use_query_map();
  let kw = RwSignal::new(String::new());
  // 默认展示「常用」，可切换为「全部」。
  let common_only = RwSignal::new(true);

  // 支持 /q-code?q=QRM 直接搜索；输入过程中不回写地址。
  Effect::new(move |_| {
    if let Some(q) = query.with(|q| q.get("q")) {
      kw.set(q);
    }
  });

  // 小写化的关键字只算一次：三组 `Memo` 共用，任何一组变化都先经过它。
  let needle = Memo::new(move |_| kw.with(|k| k.trim().to_lowercase()));
  let qcodes = Memo::new(move |_| {
    needle.with(|q| filter_indices(entries, q, SlangGroup::QCode, common_only.get()))
  });
  let abbrevs = Memo::new(move |_| {
    needle.with(|q| filter_indices(entries, q, SlangGroup::Abbrev, common_only.get()))
  });
  let phrases = Memo::new(move |_| {
    needle.with(|q| filter_indices(entries, q, SlangGroup::Phrase, common_only.get()))
  });
  let hit =
    Signal::derive(move || qcodes.with(Vec::len) + abbrevs.with(Vec::len) + phrases.with(Vec::len));

  // 分母与「常用」口径：只数「用语」分类，不受当前筛选影响。
  let total = entries.iter().filter(|e| is_slang(e)).count();
  let common_total = entries.iter().filter(|e| is_slang(e) && e.common).count();
  let subtitle = Signal::derive(move || {
    tf(
      "knowledge.qcode-lede",
      &[&total.to_string(), &common_total.to_string()],
    )
  });

  view! {
    <div class="md-root">
      <div class="md-page">
        <ModernPageHead
          kicker=TextValue::i18n("knowledge.qcode-kicker")
          title=Signal::derive(move || t("shell.q-codes-title"))
          subtitle=subtitle
          actions=ViewFn::from(|| {
            view! {
              <span class="flex flex-wrap items-center gap-2">
                <Badge tone=BadgeTone::Blue>{move || t("knowledge.qcode-tag-index")}</Badge>
                <Badge>{move || t("knowledge.qcode-tag-local")}</Badge>
              </span>
            }
          })
        />

        <div class="md-qcode">
          <QueryBar
            kw=kw
            common_only=common_only
            total=total
            common_total=common_total
            q_count=Signal::derive(move || qcodes.with(Vec::len))
            abbr_count=Signal::derive(move || abbrevs.with(Vec::len))
            phrase_count=Signal::derive(move || phrases.with(Vec::len))
            hit=hit
          />

          <div class="md-qcode-grid">
            <div class="md-qcode-dict">
              <DictPanel
                id=GROUP_Q
                index="01"
                title_key="knowledge.q-codes"
                hint_key="knowledge.three-letter-itu-codes"
                entries=entries
                list=qcodes
                common_only=common_only
              />
              <DictPanel
                id=GROUP_ABBR
                index="02"
                title_key="knowledge.contact-abbreviations"
                hint_key="knowledge.abbreviations-and-signal-reports"
                entries=entries
                list=abbrevs
                common_only=common_only
              />
              <DictPanel
                id=GROUP_PHRASE
                index="03"
                title_key="knowledge.contact-phrases"
                hint_key="knowledge.phonetic-spelling-and-codes"
                entries=entries
                list=phrases
                common_only=common_only
              />
            </div>

            // `tabindex="-1"`：查询条的「练习」胶囊跳到这里后把焦点交给练习台。
            <aside id=DRILL class="md-qcode-rail" tabindex="-1">
              <Drill entries=entries kind=DrillKind::QToMeaning />
              <Drill entries=entries kind=DrillKind::MeaningToQ />
            </aside>
          </div>
        </div>
      </div>
    </div>
  }
}
