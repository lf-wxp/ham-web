use crate::ui::BarMeter;
use ham_web_core::rst::{READABILITY, RST_EXAMPLES, SIGNAL_STRENGTH, TONE, volume_percent};
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::data::kt_tracked;
use crate::icons::{Icon, IconKind};

use super::super::audio::SignalPlayer;
use super::label_list::LabelList;
use super::listen::RstListen;
use super::quiz::RstQuiz;
use crate::i18n::{t, tf};
use crate::ui::{Button, Size, Variant};

/// 像素风 RST 信号报告页（保留旧卡片版式）。
#[component]
pub(crate) fn PixelRstPage() -> impl IntoView {
  let player = SignalPlayer::new();
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.rst-report")
        subtitle=move || t("knowledge.readability-r-strength-s")
      />

      <PageContainer>
        <div class="grid grid-cols-3 gap-3">
          <div class=crate::kit::card_class_with("p-4 text-center")>
            <div class=crate::kit::stat_text_class("")>"1–5"</div>
            <div class="mt-1 text-xs text-muted-foreground">{move || t("knowledge.readability-r")}</div>
          </div>
          <div class=crate::kit::card_class_with("p-4 text-center")>
            <div class=crate::kit::stat_text_class("")>"1–9"</div>
            <div class="mt-1 text-xs text-muted-foreground">{move || t("knowledge.signal-strength-s")}</div>
          </div>
          <div class=crate::kit::card_class_with("p-4 text-center")>
            <div class=crate::kit::stat_text_class("")>"1–9"</div>
            <div class="mt-1 text-xs text-muted-foreground">{move || t("knowledge.tone-t-cw")}</div>
          </div>
        </div>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.r-readability")}</h2>
          <LabelList rows=READABILITY />
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>
            {move || t("knowledge.s-strength")}
            <span class="ml-2 text-xs font-normal text-muted-foreground">{move || t("knowledge.tap-to-play-the")}</span>
          </h2>
          <div class="p-3">
            {SIGNAL_STRENGTH
              .iter()
              .enumerate()
              .map(|(i, &(k, v))| {
                let pct = f64::from(volume_percent(i));
                view! {
                  <div class="flex items-center gap-3 px-1 py-2 transition-colors hover:bg-inset">
                    <Button
                      variant=Variant::Outline
                      size=Size::IconSm
                      class="shrink-0 text-primary"
                      aria_label=Signal::derive(move || tf("common.preview", &[k]))
                      on_click=Callback::new(move |_| player.preview(i))
                    >
                      <Icon kind=IconKind::Play class="size-6 w-3.5" />
                    </Button>
                    <span class="w-10 shrink-0 font-mono text-sm">{move || kt_tracked(k)}</span>
                    <BarMeter value=pct as f64 class="flex-1" />
                    <span class="w-24 shrink-0 text-sm text-muted-foreground">{move || kt_tracked(v)}</span>
                  </div>
                }
              })
              .collect_view()}
          </div>
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.t-tone-cw-only")}</h2>
          <LabelList rows=TONE />
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.common-reports")}</h2>
          <LabelList rows=RST_EXAMPLES />
        </section>

        <RstListen />

        <RstQuiz />
      </PageContainer>
    </div>
  }
}
