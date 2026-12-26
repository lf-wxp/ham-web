//! 薄弱知识点分析：按正确率升序的分类条 + 细分考点下钻 + 专项练习入口。

use ham_web_core::Bank;
use ham_web_core::category_stats::CategoryStat;
use leptos::prelude::*;

use super::rate_tone;
use crate::components::common::SectionCard;
use crate::i18n::{t, tf};
use crate::kit_modern::ModernPanelBody;
use crate::ui::intl::decimal;
use crate::ui::{BarMeter, ButtonLink, Chip, ChipGroup, Size, Variant};

/// 薄弱知识点面板。
#[component]
pub(super) fn WeakTopicsPanel(
  #[prop(into)] rows: Signal<Vec<CategoryStat>>,
  bank_tab: RwSignal<Option<Bank>>,
  /// 「全部」时的练习入口落到哪个题库（取作答最多的题库，没有记录时用默认题库）。
  default_bank: Bank,
) -> impl IntoView {
  let empty = Memo::new(move |_| rows.with(Vec::is_empty));
  let bank = move || bank_tab.get().unwrap_or(default_bank);
  view! {
    <SectionCard
      title=Signal::derive(move || t("learning.weak-area-analysis"))
      meta=ViewFn::from(move || t("progress.weak-topics-kicker"))
    >
      <ModernPanelBody stack=true>
        <div class="flex flex-wrap items-center gap-2">
          <ChipGroup
            value=Signal::derive(move || {
              bank_tab.get().map_or(String::new(), |b| b.as_str().to_owned())
            })
            on_change=Callback::new(move |v: String| {
              bank_tab.set(v.parse::<Bank>().ok());
            })
            aria_label=Signal::derive(move || t("learning.weak-area-analysis"))
          >
            <Chip value="".to_owned()>{move || t("exam.all")}</Chip>
            {Bank::ALL
              .into_iter()
              .map(|b| {
                view! {
                  <Chip value=b.as_str().to_owned()>
                    {move || tf("learning.class", &[&b.to_string()])}
                  </Chip>
                }
              })
              .collect_view()}
          </ChipGroup>
        </div>
        // 「全部」视图的正确率是跨题库汇总的，练习入口却只能落到一个题库：把落点说清楚。
        {move || {
          bank_tab
            .get()
            .is_none()
            .then(|| {
              view! {
                <p class="md-muted md-sm">
                  {move || tf("progress.weak-topics-all-note", &[&default_bank.to_string()])}
                </p>
              }
            })
        }}
        {move || {
          if empty.get() {
            return view! {
              <p class="md-muted md-sm">{move || t("learning.after-practice-or-a")}</p>
            }
              .into_any();
          }
          rows
            .get()
            .into_iter()
            .map(|c| {
              let rate = c.rate();
              let tone = rate_tone(rate);
              let bank = bank();
              let href = format!(
                "/practice?bank={bank}&topic={}",
                js_sys::encode_uri_component(c.key)
              );
              let subs = c.subs.clone();
              let name = t(&c.name);
              view! {
                <div class="md-meter-action-group">
                  <div class="md-meter-action">
                    <span class="md-meter-action-name md-label">{name}</span>
                    <BarMeter
                      value=rate
                      tone=tone
                      class="md-meter-action-bar"
                    />
                    <span class="md-meter-action-rate">
                      {format!("{}%", decimal(rate, 0))}
                    </span>
                    <ButtonLink
                      href=href
                      variant=Variant::Ghost
                      size=Size::Sm
                      class="md-meter-action-go"
                    >
                      {move || t("learning.practice")}
                    </ButtonLink>
                  </div>
                  {(!subs.is_empty())
                    .then(|| {
                      view! {
                        <div class="md-meter-action-subs">
                          {subs
                            .into_iter()
                            .map(|s| {
                              let sub_rate = s.rate();
                              let sub_href = format!(
                                "/practice?bank={bank}&sub={}",
                                js_sys::encode_uri_component(&s.code)
                              );
                              let sub_name = t(&s.name);
                              view! {
                                <span class="md-muted md-sm">
                                  <span class="md-mono">{s.code}</span>
                                  " "
                                  {sub_name}
                                  <span class="md-mono">" " {format!("{}%", decimal(sub_rate, 0))}</span>
                                  <a href=sub_href class="md-link ml-1">
                                    {move || t("learning.practice")}
                                  </a>
                                </span>
                              }
                            })
                            .collect_view()}
                        </div>
                      }
                    })}
                </div>
              }
            })
            .collect_view()
            .into_any()
        }}
        <p class="md-muted md-sm">{move || t("learning.sorted-by-accuracy-ascending")}</p>
      </ModernPanelBody>
    </SectionCard>
  }
}
