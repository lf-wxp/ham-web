//! 现代风考试日程页：静态查证台。
//!
//! 页面只读 `ham_web_core::exam_schedule::{CHANNELS, CONFIRM_ITEMS, NEXT_STEPS}`
//! 三个常量数组；路线条的 3 / 5 / 3 是数组长度而非业务读数。全页只有
//! CRAC 一个外链与三个站内跳转，其余都是不可点的静态文案。

use ham_web_core::exam_schedule::{CHANNELS, CONFIRM_ITEMS, NEXT_STEPS, NextStepIcon};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use crate::i18n::{t, tf, tp};
use crate::kit_modern::{MIcon, ModernIcon, ModernNoteRow, ModernPageHead, ModernPanel};
use crate::ui::{Badge, ButtonLink, Size, TextValue, Variant};

/// 下一步卡的语义图标：由核心清单给出，与站内路径字符串无关。
fn step_icon(icon: NextStepIcon) -> MIcon {
  match icon {
    NextStepIcon::Calendar => MIcon::Calendar,
    NextStepIcon::Clock => MIcon::Clock,
    NextStepIcon::Clipboard => MIcon::Clipboard,
  }
}

/// 面板标题：两位序号 + 既有词条，随语言切换重算。
fn panel_title(no: &'static str, key: &'static str) -> TextValue {
  TextValue::from(Signal::derive(move || format!("{no} {}", t(key))))
}

/// 口径与边界第一格：外链数与站内入口数都从清单派生。
fn rules_links_text() -> String {
  let external = CHANNELS.iter().filter(|c| c.url.is_some()).count();
  let links = NEXT_STEPS.len();
  let external_n = external.to_string();
  let links_n = links.to_string();
  format!(
    "{} + {}",
    tp(
      "learning.exam-schedule-rules-links-external",
      external,
      &[&external_n],
    ),
    tp(
      "learning.exam-schedule-rules-links-inapp",
      links,
      &[&links_n],
    ),
  )
}

#[component]
pub(crate) fn ModernExamSchedule() -> impl IntoView {
  let channel_count = CHANNELS.len();
  let check_count = CONFIRM_ITEMS.len();
  let step_count = NEXT_STEPS.len();

  let channels_title = panel_title("01", "learning.exam-schedule-channels");
  let channels_meta = TextValue::from(Signal::derive(move || {
    let n = channel_count.to_string();
    tp("learning.exam-schedule-channels-meta", channel_count, &[&n])
  }));
  let checks_title = panel_title("02", "learning.exam-schedule-checklist");
  let checks_meta = TextValue::from(Signal::derive(move || {
    let n = check_count.to_string();
    tp("learning.exam-schedule-checks-meta", check_count, &[&n])
  }));
  let steps_title = panel_title("03", "learning.exam-schedule-next");
  let steps_meta = TextValue::from(Signal::derive(move || {
    let n = step_count.to_string();
    tp("learning.exam-schedule-steps-meta", step_count, &[&n])
  }));

  let tags = ViewFn::from(|| {
    view! {
      <div class="md-exs-tags">
        <Badge>{move || t("learning.exam-schedule-static")}</Badge>
        <Badge>{move || t("learning.exam-schedule-no-date-store")}</Badge>
      </div>
    }
  });

  view! {
    <div class="md-root">
      <div class="md-page md-exs-page">
        <ModernPageHead
          title=Signal::derive(move || t("learning.exam-schedule"))
          subtitle=Signal::derive(move || t("learning.exam-schedule-subtitle"))
          actions=tags
        />

        <div class="md-exs">
          <section
            class="md-exs-scope"
            aria-label=move || t("learning.exam-schedule-scope-aria")
          >
            <div class="md-exs-scope-main">
              <p class="md-exs-scope-text">
                {move || t("learning.exam-schedule-disclaimer")}
              </p>
            </div>
            <div
              class="md-exs-route"
              role="list"
              aria-label=move || t("learning.exam-schedule-route-aria")
            >
              <div class="md-exs-route-step" role="listitem">
                <span class="md-exs-route-no md-mono">"01"</span>
                <span class="md-exs-route-name">
                  {move || t("learning.exam-schedule-route-channels")}
                </span>
                <span class="md-exs-route-meta">
                  {move || {
                    let n = channel_count.to_string();
                    tp("learning.exam-schedule-count-channels", channel_count, &[&n])
                  }}
                </span>
              </div>
              <div class="md-exs-route-step" role="listitem">
                <span class="md-exs-route-no md-mono">"02"</span>
                <span class="md-exs-route-name">
                  {move || t("learning.exam-schedule-route-checks")}
                </span>
                <span class="md-exs-route-meta">
                  {move || {
                    let n = check_count.to_string();
                    tp("learning.exam-schedule-count-checks", check_count, &[&n])
                  }}
                </span>
              </div>
              <div class="md-exs-route-step" role="listitem">
                <span class="md-exs-route-no md-mono">"03"</span>
                <span class="md-exs-route-name">
                  {move || t("learning.exam-schedule-route-next")}
                </span>
                <span class="md-exs-route-meta">
                  {move || {
                    let n = step_count.to_string();
                    tp("learning.exam-schedule-count-next", step_count, &[&n])
                  }}
                </span>
              </div>
            </div>
          </section>

          <ModernPanel
            flush=true
            class="md-exs-panel"
            title=channels_title
            meta=channels_meta
          >
            <ul
              class="md-exs-channels"
              aria-label=move || t("learning.exam-schedule-channels-aria")
            >
              {CHANNELS
                .iter()
                .enumerate()
                .map(|(index, channel)| {
                  let channel = *channel;
                  let number = format!("CH-{:02}", index + 1);
                  let action = match channel.url {
                    Some(url) => {
                      view! {
                        <ButtonLink
                          href=url
                          variant=Variant::Outline
                          size=Size::Sm
                          class="md-exs-ch-link"
                          target="_blank"
                          rel="noopener noreferrer"
                          title=TextValue::from(
                            Signal::derive(move || {
                              let name = t(channel.name);
                              tf("learning.exam-schedule-open-site-title", &[&name])
                            }),
                          )
                        >
                          {move || t("learning.exam-schedule-open-site")}
                          <ModernIcon kind=MIcon::ExternalLink class="md-exs-ch-link-ico" />
                        </ButtonLink>
                      }
                        .into_any()
                    }
                    None => {
                      view! {
                        <span class="md-exs-ch-none">
                          {move || t("learning.exam-schedule-no-site")}
                        </span>
                      }
                        .into_any()
                    }
                  };
                  view! {
                    <li class="md-exs-ch">
                      <span class="md-exs-ch-no md-mono">{number}</span>
                      <div class="md-exs-ch-main">
                        <h3 class="md-exs-ch-name">{move || t(channel.name)}</h3>
                        <p class="md-exs-ch-what">
                          <span class="md-exs-k">
                            {move || t("learning.exam-schedule-what-label")}
                          </span>
                          {move || t(channel.what)}
                        </p>
                      </div>
                      <div class="md-exs-entry">
                        <span class="md-exs-k">
                          {move || t("learning.exam-schedule-entry-label")}
                        </span>
                        <p class="md-exs-entry-text">{move || t(channel.entry)}</p>
                      </div>
                      <div class="md-exs-ch-act">{action}</div>
                    </li>
                  }
                })
                .collect_view()}
            </ul>
            <ModernNoteRow bordered=true>
              <span class="md-exs-note">
                {move || t("learning.exam-schedule-channels-note")}
              </span>
            </ModernNoteRow>
          </ModernPanel>

          <ModernPanel
            flush=true
            class="md-exs-panel"
            title=checks_title
            meta=checks_meta
          >
            <ul
              class="md-exs-checks"
              aria-label=move || {
                let n = check_count.to_string();
                tp("learning.exam-schedule-checks-aria", check_count, &[&n])
              }
            >
              {CONFIRM_ITEMS
                .iter()
                .enumerate()
                .map(|(index, item)| {
                  let (title_key, desc_key) = *item;
                  let number = format_ordinal(index);
                  view! {
                    <li class="md-exs-check">
                      <span class="md-exs-check-no md-mono">{number}</span>
                      <span class="md-exs-check-title">{move || t(title_key)}</span>
                      <span class="md-exs-check-desc">{move || t(desc_key)}</span>
                    </li>
                  }
                })
                .collect_view()}
            </ul>
            <ModernNoteRow bordered=true>
              <span class="md-exs-note">
                {move || {
                  let n = check_count.to_string();
                  tp("learning.exam-schedule-checks-note", check_count, &[&n])
                }}
              </span>
            </ModernNoteRow>
          </ModernPanel>

          <ModernPanel class="md-exs-panel" title=steps_title meta=steps_meta>
            <ul
              class="md-exs-steps"
              aria-label=move || t("learning.exam-schedule-steps-aria")
            >
              {NEXT_STEPS
                .iter()
                .enumerate()
                .map(|(index, step)| {
                  let step = *step;
                  let primary = index == 0;
                  let icon = step_icon(step.icon);
                  let variant = if primary {
                    Variant::Default
                  } else {
                    Variant::Outline
                  };
                  let action = view! {
                    <ButtonLink
                      href=step.href
                      variant=variant
                      class="md-exs-step-btn"
                      arrow=true
                    >
                      {move || t(step.action)}
                    </ButtonLink>
                  };
                  view! {
                    <li class="md-exs-step" data-primary=primary.then_some("1")>
                      <div class="md-exs-step-top">
                        <span class="md-exs-step-no md-mono">
                          {format_ordinal(index)}
                        </span>
                        <span class="md-exs-step-ico" aria-hidden="true">
                          <ModernIcon kind=icon />
                        </span>
                      </div>
                      <h3 class="md-exs-step-title">{move || t(step.title)}</h3>
                      <p class="md-exs-step-desc">{move || t(step.desc)}</p>
                      {action}
                    </li>
                  }
                })
                .collect_view()}
            </ul>
          </ModernPanel>

          <ModernPanel
            class="md-exs-panel"
            title=TextValue::i18n("learning.exam-schedule-rules-title")
            meta=TextValue::i18n("learning.exam-schedule-rules-meta")
          >
            <div class="md-exs-rules">
              <div class="md-exs-rule">
                <span class="md-exs-rule-title">
                  {move || rules_links_text()}
                </span>
                <p class="md-exs-note">
                  {move || t("learning.exam-schedule-rules-links-desc")}
                </p>
              </div>
              <div class="md-exs-rule">
                <span class="md-exs-rule-title">
                  {move || t("learning.exam-schedule-rules-readings")}
                </span>
                <p class="md-exs-note">
                  {move || {
                    let channels = channel_count.to_string();
                    let checks = check_count.to_string();
                    let steps = step_count.to_string();
                    tf(
                      "learning.exam-schedule-rules-readings-desc",
                      &[&channels, &checks, &steps],
                    )
                  }}
                </p>
              </div>
              <div class="md-exs-rule">
                <span class="md-exs-rule-title">
                  {move || t("learning.exam-schedule-rules-filters")}
                </span>
                <p class="md-exs-note">
                  {move || t("learning.exam-schedule-rules-filters-desc")}
                </p>
              </div>
            </div>
          </ModernPanel>

          <div class="md-exs-foot">
            <span class="md-exs-note">
              {move || t("learning.exam-schedule-source-note")}
            </span>
            <Badge>{move || t("learning.exam-schedule-footer-tag")}</Badge>
          </div>
        </div>
      </div>
    </div>
  }
}
