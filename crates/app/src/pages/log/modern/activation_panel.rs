//! 野外激活导出面板（设计板「野外激活导出 / SOTA · POTA」）：选平台、填编号、
//! 生成提交文件。
//!
//! 文件内容、编号校验与跳过规则都在 `ham-web-core::activation_export`；这里只负责
//! 选平台、选编号、把结果摆出来并触发下载。默认不预生成 —— 点「生成提交文件」才出结果，
//! 与设计板的交互一致。

use ham_web_core::activation_export::{
  Export, Platform, RefError, Skipped, candidates, check_ref, export,
};
use leptos::prelude::*;

use crate::i18n::{t, tf, tp};
use crate::ui::{Button, Chip, ChipGroup, Field, Input, Size, Variant};
use crate::util::{download_text, unique_id};

use super::super::use_log_store;

/// 平台短键 → 枚举（下拉 / 胶囊的值）。
fn platform_of(v: &str) -> Platform {
  if v == "sota" {
    Platform::Sota
  } else {
    Platform::Pota
  }
}

/// 跳过原因的明细行（只列非零的）。
fn skipped_lines(s: &Skipped) -> Vec<String> {
  let mut v = Vec::new();
  if s.bad_datetime > 0 {
    v.push(tp(
      "log.activation-skipped-datetime",
      s.bad_datetime as u32,
      &[&s.bad_datetime.to_string()],
    ));
  }
  if s.missing_data > 0 {
    v.push(tp(
      "log.activation-skipped-missing",
      s.missing_data as u32,
      &[&s.missing_data.to_string()],
    ));
  }
  if s.unsupported_mode > 0 {
    v.push(tp(
      "log.activation-skipped-mode",
      s.unsupported_mode as u32,
      &[&s.unsupported_mode.to_string()],
    ));
  }
  v
}

#[component]
pub(super) fn ModernActivationPanel() -> impl IntoView {
  let store = use_log_store();
  let logbook = store.logbook;
  let book = store.station;

  let platform = RwSignal::new("pota".to_owned());
  let reference = RwSignal::new(String::new());
  let ref_id = unique_id("activation-ref");
  // 点「生成提交文件」后才算：`None` = 还没点过。
  let outcome = RwSignal::new(None::<Result<Export, RefError>>);
  // 上一次生成后日志又变了：结果已清空，需要重新生成。
  let stale = RwSignal::new(false);

  // 日志里出现过的该平台编号：点一下就填进输入框。
  let found = Memo::new(move |_| {
    let p = platform_of(&platform.get());
    logbook.with(|lb| candidates(&lb.entries, p))
  });

  // 切换平台后编号格式就变了：直接换成新平台里最常用的那个，并清掉上一次的结果。
  Effect::new(move |_| {
    platform.track();
    let first = found.with_untracked(|f| f.first().map(|(r, _)| r.clone()));
    reference.set(first.unwrap_or_default());
    outcome.set(None);
    stale.set(false);
  });

  // 日志或台站档案变了，已生成的文件就不再是当前日志的导出：清空并提示重新生成，
  // 避免用户把旧文件当成最新结果提交。
  Effect::new(move |_| {
    logbook.track();
    book.track();
    if outcome.get_untracked().is_some() {
      outcome.set(None);
      stale.set(true);
    }
  });

  let generate = Callback::new(move |()| {
    let p = platform_of(&platform.get());
    let r = reference.get();
    let result = match check_ref(p, &r) {
      Err(e) => Err(e),
      Ok(r) => logbook.with(|lb| book.with(|b| export(&lb.entries, b, p, &r))),
    };
    outcome.set(Some(result));
    stale.set(false);
  });

  view! {
    <section class="md-panel md-panel-flush">
      <div class="md-section-title">
        <h2 class="min-w-0">{move || t("log.activation-panel-title")}</h2>
        <span class="md-card-meta md-label">{move || t("log.activation-panel-meta")}</span>
      </div>
      <div class="flex flex-col gap-3 p-3.5">
        <ChipGroup
          value=platform
          on_change=Callback::new(move |v: String| platform.set(v))
          aria_label=Signal::derive(move || t("log.activation-platform"))
        >
          <Chip value="pota".to_owned()>
            {view! { {move || t("radio.pota-parks")} }.into_any()}
          </Chip>
          <Chip value="sota".to_owned()>
            {view! { {move || t("radio.sota-summits")} }.into_any()}
          </Chip>
        </ChipGroup>

        <Field
          label=Signal::derive(move || {
            if platform.get() == "sota" {
              t("log.activation-my-summit")
            } else {
              t("log.activation-my-park")
            }
          })
          r#for=ref_id.clone()
        >
          <Input
            id=ref_id
            value=reference
            on_change=Callback::new(move |v: String| {
              reference.set(v);
              outcome.set(None);
              stale.set(false);
            })
            placeholder=Signal::derive(move || {
              if platform.get() == "sota" { "BY/BJ-001".to_owned() } else { "CN-0123".to_owned() }
            })
            class="uppercase"
          />
        </Field>

        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex min-w-0 flex-wrap items-center gap-1">
            {move || {
              let list = found.get();
              (!list.is_empty())
                .then(|| {
                  view! {
                    <span class="md-label">{move || t("log.activation-in-your-log")}</span>
                    {list
                      .into_iter()
                      .map(|(r, n)| {
                        let pick = r.clone();
                        view! {
                          <Button
                            variant=Variant::Ghost
                            size=Size::Xs
                            on_click=Callback::new(move |_| {
                              reference.set(pick.clone());
                              outcome.set(None);
                              stale.set(false);
                            })
                          >
                            {tp("common.records", n as u32, &[&r, &n.to_string()])}
                          </Button>
                        }
                      })
                      .collect_view()}
                  }
                })
            }}
          </div>
          <Button variant=Variant::Outline size=Size::Sm on_click=generate>
            {move || t("log.activation-generate")}
          </Button>
        </div>

        {move || match outcome.get() {
          None => view! {
            <p class="md-muted md-sm">
              {move || {
                if stale.get() {
                  t("log.activation-stale")
                } else {
                  t("log.activation-enter-ref")
                }
              }}
            </p>
          }
          .into_any(),
          Some(Err(RefError::Empty)) => {
            let key = if found.with(|f| f.is_empty()) {
              "log.activation-no-refs-in-log"
            } else {
              "log.activation-enter-ref"
            };
            view! { <p class="md-label">{t(key)}</p> }.into_any()
          }
          Some(Err(RefError::BadFormat)) => {
            let key = if platform.get() == "sota" {
              "log.activation-bad-sota-ref"
            } else {
              "log.activation-bad-pota-ref"
            };
            view! { <p class="md-label md-danger-text" role="alert">{t(key)}</p> }.into_any()
          }
          Some(Ok(x)) => {
            let p = platform_of(&platform.get());
            let min = p.min_qsos();
            let lines = skipped_lines(&x.skipped);
            let empty = x.files.is_empty();
            let files = x.files;
            view! {
              <div class="flex flex-col gap-2">
                {empty
                  .then(|| {
                    view! {
                      <p class="md-label" role="status">
                        {t("log.activation-nothing-to-export")}
                      </p>
                    }
                  })}
                {(!lines.is_empty())
                  .then(|| {
                    view! {
                      <ul class="flex flex-col gap-0.5">
                        {lines.into_iter().map(|l| view! { <li class="md-label">{l}</li> }).collect_view()}
                      </ul>
                    }
                  })}
                <ul class="flex flex-col gap-1.5">
                  {files
                    .into_iter()
                    .map(|f| {
                      let (name, content) = (f.name.clone(), f.content.clone());
                      let short = f.qsos < min;
                      let mime = if p == Platform::Sota { "text/csv" } else { "text/plain" };
                      view! {
                        <li class="flex flex-wrap items-center gap-x-3 gap-y-1 border px-3 py-2 text-sm">
                          <span class="font-mono text-xs">{f.name.clone()}</span>
                          <span class="md-label">
                            {tp("log.activation-file-qsos", f.qsos as u32, &[&f.date, &f.qsos.to_string()])}
                          </span>
                          {short
                            .then(|| {
                              view! {
                                <span class="md-label md-danger-text">
                                  {tf("log.activation-below-minimum", &[&min.to_string()])}
                                </span>
                              }
                            })}
                          <Button
                            variant=Variant::Ghost
                            size=Size::Xs
                            class="ms-auto"
                            aria_label=Signal::derive({
                              let name = name.clone();
                              move || tf("log.activation-download-file", &[&name])
                            })
                            on_click=Callback::new(move |_| download_text(&name, &content, mime))
                          >
                            {move || t("log.activation-download")}
                          </Button>
                        </li>
                      }
                    })
                    .collect_view()}
                </ul>
              </div>
            }
            .into_any()
          }
        }}

        <p class="md-muted md-sm">{move || t("log.activation-panel-note")}</p>
      </div>
    </section>
  }
}
