//! 首页题库选择器：题库版本下拉（含可用状态）、刷新配置（失败自动重试一次）、题库类别单选。

use std::time::Duration;

mod status_icon;
use status_icon::status_icon;

use ham_web_core::{Bank, QuestionVersion};
use leptos::prelude::*;
use leptos::task::spawn_local;

use crate::data::{self, VersionStatus};
use crate::i18n::{bank_class, t, tf};
use crate::icons::{Icon, IconKind};
use crate::ui::{
  Badge, BadgeTone, Button, Chip, ChipGroup, ControlSize, Select, SelectItem, Size, Tooltip,
  Variant, push_success,
};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum RefreshState {
  Idle,
  Loading,
  Error,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum ErrorKind {
  Network,
  Config,
  Timeout,
  Unknown,
}

impl ErrorKind {
  const fn as_str(self) -> &'static str {
    match self {
      Self::Network => "network",
      Self::Config => "config",
      Self::Timeout => "timeout",
      Self::Unknown => "unknown",
    }
  }
}

#[derive(Debug, Clone, PartialEq)]
struct VersionWithStatus {
  version: QuestionVersion,
  status: Option<VersionStatus>,
}

fn classify(message: &str) -> (ErrorKind, String) {
  if ["Failed to fetch", "NetworkError", "Load failed"]
    .iter()
    .any(|p| message.contains(p))
  {
    (ErrorKind::Network, t("exam.network-error-u-2014"))
  } else if message.contains("timeout") {
    (ErrorKind::Timeout, t("exam.request-timed-out-u"))
  } else if message.contains("config") {
    (ErrorKind::Config, t("exam.failed-to-load-config"))
  } else if message.is_empty() {
    (ErrorKind::Unknown, t("exam.unknown-error-u-2014"))
  } else {
    (
      ErrorKind::Unknown,
      tf("exam.unknown-error-detail", &[message]),
    )
  }
}

fn status_text(v: &VersionWithStatus) -> String {
  match &v.status {
    None => t("exam.status-unknown"),
    Some(s) if s.is_available => tf(
      "exam.includes",
      &[&s
        .available_banks
        .iter()
        .map(|b| b.as_str())
        .collect::<Vec<_>>()
        .join(", ")],
    ),
    Some(s) => s
      .error
      .clone()
      .unwrap_or_else(|| t("exam.no-banks-available")),
  }
}

/// 按 **当前界面语言** 格式化版本日期。
///
/// 调用点必须把整条日期（连同前面的「更新于」）放进同一个 `move ||`：
/// 只在里面包 `t()` 会让日期停在首次渲染时的语言。
fn locale_date(iso: &str) -> String {
  let d = js_sys::Date::new(&wasm_bindgen::JsValue::from_str(iso));
  let locale = crate::i18n::locale().get_untracked().intl_code();
  String::from(d.to_locale_date_string(locale, &wasm_bindgen::JsValue::UNDEFINED))
}

#[component]
pub fn QuestionBankSelector(
  selected_version: RwSignal<Option<String>>,
  selected_bank: RwSignal<Bank>,
  #[prop(into)] disabled: Signal<bool>,
  /// 紧凑模式：摆在首页首屏左栏底部的 BAND 行，题库标签 + 类别键 + 版本下拉 + 刷新挤在一行。
  /// 像素首页保持完整版（大标题、更新时间、类别说明都不省）。
  #[prop(optional)]
  compact: bool,
) -> impl IntoView {
  // 类别标签原先写死 `pxl-label`：这个组件只在像素首页用过，串风格没暴露。现代风首页
  // 复用后必须按皮肤分叉；现代侧交给共享语义工具类，由变量层映射到现代 token。
  let label_class = if crate::kit::is_modern_at_mount() {
    ""
  } else {
    "pxl-label"
  };
  // 刷新失败块：像素风用 2px 硬边框，现代风的卡片描边只有 1px。
  let notice_border = if crate::kit::is_modern_at_mount() {
    "border"
  } else {
    "border-2"
  };
  let versions = RwSignal::new(Vec::<VersionWithStatus>::new());
  let loading = RwSignal::new(true);
  let refresh_state = RwSignal::new(RefreshState::Idle);
  let error_message = RwSignal::new(String::new());
  let error_kind = RwSignal::new(None::<ErrorKind>);
  let retry_count = RwSignal::new(0u32);
  let auto_retrying = RwSignal::new(false);

  let reload = move || async move {
    loading.set(true);
    match data::all_versions(false).await {
      Ok(list) => {
        let mut out = Vec::with_capacity(list.len());
        for v in list {
          let status = data::version_status(&v.id, false).await;
          out.push(VersionWithStatus {
            version: v,
            status: Some(status),
          });
        }
        if selected_version.get_untracked().is_none() {
          let pick = out
            .iter()
            .find(|v| v.version.is_latest && v.status.as_ref().is_some_and(|s| s.is_available))
            .or_else(|| {
              out
                .iter()
                .find(|v| v.status.as_ref().is_some_and(|s| s.is_available))
            })
            .or_else(|| out.first());
          if let Some(p) = pick {
            selected_version.set(Some(p.version.id.clone()));
          }
        }
        versions.set(out);
      }
      Err(e) => web_sys::console::error_1(
        &format!("[ERROR] Failed to load question bank versions {e}").into(),
      ),
    }
    loading.set(false);
  };

  spawn_local(reload());

  let selected_data = Memo::new(move |_| {
    let id = selected_version.get()?;
    versions.with(|vs| vs.iter().find(|v| v.version.id == id).cloned())
  });
  let available_banks = Memo::new(move |_| {
    selected_data.with(|d| {
      d.as_ref()
        .and_then(|d| d.status.as_ref())
        .map(|s| s.available_banks.clone())
        .unwrap_or_default()
    })
  });

  // 当前版本不含所选题库时，自动切换到第一个可用题库
  Effect::new(move |_| {
    let banks = available_banks.get();
    if let Some(first) = banks.first()
      && !banks.contains(&selected_bank.get())
    {
      selected_bank.set(*first);
    }
  });

  let handle_refresh = StoredValue::new(None::<Callback<bool>>);
  let refresh = Callback::new(move |is_retry: bool| {
    if refresh_state.get_untracked() == RefreshState::Loading {
      return;
    }
    let was_auto = auto_retrying.get_untracked();
    let count = retry_count.get_untracked();
    refresh_state.set(RefreshState::Loading);
    error_message.set(String::new());
    error_kind.set(None);
    if is_retry {
      retry_count.update(|c| *c += 1);
      auto_retrying.set(true);
    } else {
      retry_count.set(0);
      auto_retrying.set(false);
    }
    spawn_local(async move {
      match data::refresh_all().await {
        Ok(()) => {
          reload().await;
          // 成功不再把按钮染绿 3 秒（那是自造的第二套反馈）：回到空闲态，用全站统一的 Toast 告知。
          refresh_state.set(RefreshState::Idle);
          retry_count.set(0);
          auto_retrying.set(false);
          push_success(t("exam.refresh-bank-done"));
        }
        Err(e) => {
          web_sys::console::error_1(
            &tf("common.error-failed-to-refresh", &[&(e).to_string()]).into(),
          );
          let (kind, msg) = classify(&e.to_string());
          error_kind.set(Some(kind));
          error_message.set(msg);
          refresh_state.set(RefreshState::Error);
          if !is_retry && !was_auto && count < 2 {
            let delay = 1000u64 << count;
            set_timeout(
              move || {
                if let Some(cb) = handle_refresh.get_value() {
                  cb.run(true);
                }
              },
              Duration::from_millis(delay),
            );
          } else {
            auto_retrying.set(false);
            set_timeout(
              move || refresh_state.set(RefreshState::Idle),
              Duration::from_secs(3),
            );
          }
        }
      }
    });
  });
  handle_refresh.set_value(Some(refresh));

  // 按钮文案随状态变；颜色不变。成功走 Toast，失败详情在下方的错误块里 ——
  // 以前这里给按钮自造了三种底色（还同时写了 red 与 orange 两套互相冲突的类）。
  let refresh_label = move || match refresh_state.get() {
    RefreshState::Loading => {
      if auto_retrying.get() && retry_count.get() > 0 {
        tf("exam.auto-retry-2-u", &[&retry_count.get().to_string()])
      } else {
        t("exam.refreshing-u-2026")
      }
    }
    RefreshState::Error => {
      if retry_count.get() >= 2 || auto_retrying.get() {
        t("exam.retry")
      } else {
        t("exam.failed")
      }
    }
    RefreshState::Idle => t("exam.refresh"),
  };
  // 刷新进行中：按钮自己的 `loading` 已经会转圈，调用点不再另加图标/文案，
  // 免得出现「第二个 icon」或和自带 spinner 叠在一起。
  let refreshing = Signal::derive(move || refresh_state.get() == RefreshState::Loading);

  let trigger = move || {
    selected_data.get().map(|v| {
      view! {
        <div class="flex items-center gap-2">
          {status_icon(&v)}
          <span>{v.version.name.clone()}</span>
          {v.version.is_latest.then(|| view! { <Badge tone=BadgeTone::Blue class="text-xs">{move || t("exam.latest")}</Badge> })}
        </div>
      }
    })
  };

  // 紧凑版的触发器只留版本名：状态灯与「最新」徽标是完整版（像素首页）的信息密度，
  // 放进首屏 BAND 行会把一行小标签变成一排控件。不可用的版本仍要看得出来，所以只在**异常**时带状态图标；
  // 「最新」与每个版本的可用状态都在展开的列表里。
  // 首行会被窄屏压到 70px：名字必须自己 `truncate`，靠 `Select` 触发器那层
  // `[&>span]:line-clamp-1` 只夹得住直接子元素，夹不住这里嵌套的 flex，
  // 少了这一步「2025年10月版本」会折成三行并溢出 30px 高的按钮。
  let trigger_compact = move || {
    selected_data.get().map(|v| {
      let ok = v.status.as_ref().is_some_and(|s| s.is_available);
      view! {
        <span class="flex min-w-0 items-center gap-2 overflow-hidden">
          {(!ok).then(|| view! { <span class="shrink-0">{status_icon(&v)}</span> })}
          <span class="min-w-0 truncate">{v.version.name.clone()}</span>
        </span>
      }
    })
  };

  let items = move || {
    versions
      .get()
      .into_iter()
      .map(|v| {
        view! {
          <SelectItem value=v.version.id.clone()>
            // 不再画版本状态图标：选中项右端已有全站统一的 ✓，再放一枚绿色可用勾
            // 会变成两个 check。状态由第二行文字说清（含哪些题库 / 错误文案 / 状态未知），
            // 异常版本被选中后触发器上仍会保留警示图标。
            // 面板比触发器宽一档（`panel_class`），但仍是窄浮层：每层 flex 都要 `min-w-0`
            // 才允许收缩，名称与「最新」徽标用 `flex-wrap` 兜底折行 —— 否则长版本名 +
            // 徽标的 min-content 会把行撑宽，触发面板的横向滚动条。
            <div class="flex min-w-0 flex-col">
              <div class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                <span class="min-w-0">{v.version.name.clone()}</span>
                {v
                  .version
                  .is_latest
                  .then(|| view! { <Badge tone=BadgeTone::Blue class="shrink-0 text-xs">{move || t("exam.latest")}</Badge> })}
              </div>
              <div class="text-xs text-muted-foreground">{status_text(&v)}</div>
            </div>
          </SelectItem>
        }
      })
      .collect_view()
  };

  let error_block = move || {
    (refresh_state.get() == RefreshState::Error
      && !error_message.get().is_empty()
      && (retry_count.get() >= 2 || !auto_retrying.get()))
    .then(|| {
      view! {
        <div class=crate::cn::cn(&[notice_border, "mt-2 border-destructive bg-card p-3"]) role="alert">
          <div class="flex items-start gap-2">
            <Icon kind=IconKind::AlertCircle class="size-6 shrink-0 text-hp-text" />
            <div class="flex-1">
              <div class="text-sm text-hp-text">
                {move || t("exam.refresh-failed")} {move || error_kind.get().map(|k| format!("({})", k.as_str()))}
              </div>
              <div class="mt-1 text-xs text-muted-foreground">{move || error_message.get()}</div>
              <div class="mt-2">
                <Button
                  variant=Variant::Outline
                  size=Size::Xs
                  on_click=Callback::new(move |_| refresh.run(false))
                >
                  {move || t("exam.retry-manually")}
                </Button>
              </div>
            </div>
          </div>
        </div>
      }
    })
  };

  let bank_value = Signal::derive(move || selected_bank.get().as_str().to_owned());
  let on_bank = Callback::new(move |v: String| {
    if let Ok(b) = v.parse() {
      selected_bank.set(b);
    }
  });

  view! {
    {move || {
      if loading.get() && versions.with(Vec::is_empty) {
        // 紧凑版在首屏 BAND 行：只占一行文字，避免加载态把左栏内容推下去。
        if compact {
          return view! {
            <span class="md-home-picker-loading">
              <Icon kind=IconKind::Loader2 class="size-6 animate-spin" />
              {move || t("exam.loading-bank-versions-u")}
            </span>
          }
          .into_any();
        }
        return view! {
          <div class="space-y-4">
            <div class="flex items-center gap-2 text-sm text-muted-foreground">
              <Icon kind=IconKind::Loader2 class="size-6 animate-spin" />
              {move || t("exam.loading-bank-versions-u")}
            </div>
          </div>
        }
        .into_any();
      }
      // 紧凑版：首页首屏左栏底部的 BAND 行。视觉上只是一枚标签 + 三个类别键 + 版本下拉，
      // 但控件、键盘契约与无障碍名仍与完整版共用同一个 `Select` / `ChipGroup`。
      if compact {
        return view! {
          <div class="md-home-picker">
            // 标签 + 类别键 + 版本 + 刷新同排；窄屏允许折行（BAND 行本身可折行）。
            <div class="md-home-picker-controls">
              <span class="md-label">{move || t("home.band-bank")}</span>
              <ChipGroup
                value=bank_value
                on_change=on_bank
                aria_label=Signal::derive(move || t("exam.select-a-bank"))
                disabled=Signal::derive(move || disabled.get() || available_banks.with(Vec::is_empty))
              >
                {move || {
                  available_banks
                    .get()
                    .into_iter()
                    .map(|bank| {
                      view! {
                        <Chip value=bank.as_str()>{move || bank_class(bank.as_str())}</Chip>
                      }
                    })
                    .collect_view()
                }}
              </ChipGroup>
              <div class="md-home-picker-version">
                <Select
                  size=ControlSize::Sm
                  value=selected_version
                  on_change=Callback::new(move |v| selected_version.set(Some(v)))
                  disabled=Signal::derive(move || disabled.get() || versions.with(Vec::is_empty))
                  placeholder=Signal::derive(move || t("exam.select-a-bank-version"))
                  aria_label=Signal::derive(move || t("exam.select-a-bank-version"))
                  trigger=trigger_compact
                  class="md-home-picker-select"
                  // 触发器只有版本名那么宽，展开的面板要容纳「状态图标 + 名称 + 最新徽标 + 状态说明」。
                  panel_class="w-[15rem]"
                >
                  {items}
                </Select>
              </div>
              <Tooltip label=Signal::derive(move || {
                let m = error_message.get();
                if m.is_empty() { t("exam.refresh-bank-config") } else { m }
              })>
                <Button
                  variant=Variant::Secondary
                  size=Size::IconSm
                  class="md-home-picker-refresh"
                  loading=refreshing
                  disabled=disabled
                  aria_label=Signal::derive(refresh_label)
                  on_click=Callback::new(move |_| refresh.run(false))
                >
                  {move || {
                    (!refreshing.get())
                      .then(|| view! { <Icon kind=IconKind::RefreshCw class="size-6" /> })
                  }}
                </Button>
              </Tooltip>
            </div>
            {move || {
              (available_banks.with(Vec::is_empty) && selected_version.with(Option::is_some))
                .then(|| {
                  view! {
                    <span class="basis-full text-xs text-muted-foreground">
                      {move || t("exam.no-banks-available-for")}
                    </span>
                  }
                })
            }}
            {error_block}
          </div>
        }
        .into_any();
      }
      view! {
        <div class="space-y-4">
          <div class="space-y-2">
            <div class="flex items-baseline justify-between">
              <div class="text-sm text-muted-foreground">{move || t("exam.bank-version")}</div>
              <div class="flex items-center gap-2">
                {move || {
                  selected_data
                    .get()
                    .map(|v| {
                      let updated_at = v.version.updated_at.clone();
                      view! {
                        <div class="text-xs text-muted-foreground">
                          {move || format!("{} {}", t("exam.updated"), locale_date(&updated_at))}
                        </div>
                      }
                    })
                }}
                <Tooltip label=Signal::derive(move || {
                  let m = error_message.get();
                  if m.is_empty() { t("exam.refresh-bank-config") } else { m }
                })>
                  <Button
                    variant=Variant::Outline
                    size=Size::Xs
                    loading=refreshing
                    disabled=disabled
                    on_click=Callback::new(move |_| refresh.run(false))
                  >
                    {move || {
                      (!refreshing.get())
                        .then(|| view! { <Icon kind=IconKind::RefreshCw class="size-6" /> })
                    }}
                    {refresh_label}
                    <span class="sr-only">{move || t("exam.refresh-config")}</span>
                  </Button>
                </Tooltip>
              </div>
            </div>
            <Select
              value=selected_version
              on_change=Callback::new(move |v| selected_version.set(Some(v)))
              disabled=Signal::derive(move || disabled.get() || versions.with(Vec::is_empty))
              placeholder=Signal::derive(move || t("exam.select-a-bank-version"))
              trigger=trigger
            >
              {items}
            </Select>
            {error_block}
          </div>

          // 题库类别是一排波段键（`docs/ui/pixel.md` §3.4）；选中题库的说明写在键下面一行。
          <div class="space-y-2">
            <span class=crate::cn::cn(&[label_class, "block text-xs text-muted-foreground"])>{move || t("home.band-bank")}</span>
            <ChipGroup
              value=bank_value
              on_change=on_bank
              aria_label=Signal::derive(move || t("exam.select-a-bank"))
              disabled=Signal::derive(move || disabled.get() || available_banks.with(Vec::is_empty))
            >
              {move || {
                available_banks
                  .get()
                  .into_iter()
                  .map(|bank| view! { <Chip value=bank.as_str()>{move || bank_class(bank.as_str())}</Chip> })
                  .collect_view()
              }}
            </ChipGroup>
            {move || {
              selected_data
                .get()
                .map(|v| v.version.banks.get(selected_bank.get()).description.clone())
                .filter(|d| !d.is_empty())
                .map(|d| view! { <p class="text-xs text-muted-foreground">{d}</p> })
            }}
            {move || {
              (available_banks.with(Vec::is_empty) && selected_version.with(Option::is_some))
                .then(|| {
                  view! {
                    <div class="text-sm text-muted-foreground flex items-center gap-2">
                      <Icon kind=IconKind::XCircle class="size-6 text-hp-text" />
                      {move || t("exam.no-banks-available-for")}
                    </div>
                  }
                })
            }}
          </div>
        </div>
      }
      .into_any()
    }}
  }
}
