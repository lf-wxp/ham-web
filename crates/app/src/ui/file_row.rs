//! 上传文件行：文件名 / 大小 / 进度条 / 状态（上传中、完成、失败可重试）。
//!
//! 设计板 `F.fileRow` 的落点。它只是「一行」的展示，不负责真正的上传：
//! 进度与状态由调用方给出，重试是回调 —— 这样解码器、备份、题库导入可以共用同一行，
//! 各自的传输实现留在页面里。状态文字始终可见（不只靠颜色），失败行才出现重试按钮。
//!
//! `state` 是信号：上传进度逐次推进时只改条与文字，不重建整行（也不重挂 `Progress` 的 40 格）。

use leptos::prelude::*;

use crate::i18n::t;

use super::button::Button;
use super::control::TextValue;
use super::progress::{Progress, ProgressTone};
use super::{Size, Variant};

/// 一行的状态。`Uploading` 带 0–100 的进度。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum FileRowState {
  Uploading(u8),
  Done,
  Error,
}

/// 失败行的残进度：停在约六成 —— 满格会被读成「完成」，空条又丢了「传输中断」的
/// 视觉信号；红色（`data-state="error"` 给填充上色）叠在这段残进度上。
const ERROR_BAR_PERCENT: u8 = 62;

/// 条的百分比：上传中取实际进度（夹在 100 内），完成满格，失败停在残进度。
fn percent_of(state: FileRowState) -> u8 {
  match state {
    FileRowState::Uploading(p) => p.min(100),
    FileRowState::Done => 100,
    FileRowState::Error => ERROR_BAR_PERCENT,
  }
}

/// `data-state` 的取值（现代风 CSS 靠它给失败行的填充上色）。
fn attr_of(state: FileRowState) -> &'static str {
  match state {
    FileRowState::Uploading(_) => "uploading",
    FileRowState::Done => "done",
    FileRowState::Error => "error",
  }
}

fn tone_of(state: FileRowState) -> ProgressTone {
  match state {
    FileRowState::Uploading(_) => ProgressTone::Accent,
    FileRowState::Done => ProgressTone::Green,
    FileRowState::Error => ProgressTone::Danger,
  }
}

/// 文件行。
#[component]
pub fn FileRow(
  /// 文件名（过长时省略号截断）。
  #[prop(into)]
  name: String,
  /// 大小等副标题（如 `1.8 MB`）。
  #[prop(optional, into)]
  size: Option<String>,
  /// 当前状态；传信号即可随上传推进。
  #[prop(into)]
  state: Signal<FileRowState>,
  /// 失败时的重试回调；不传则显示「失败」文字而不给按钮。
  #[prop(optional, into)]
  on_retry: Option<Callback<()>>,
  /// 重试按钮文案（默认「再试一次」）。
  #[prop(optional, into)]
  retry_label: Option<TextValue>,
) -> impl IntoView {
  let modern = crate::kit::is_modern_at_mount();
  let retry_label = retry_label.unwrap_or_else(|| TextValue::i18n("common.retry"));
  let (row_class, name_class, size_class, state_class) = if modern {
    (
      "md-file-row",
      "md-file-name",
      "md-file-size",
      "md-file-state",
    )
  } else {
    (
      "flex items-center gap-2 border-b border-dashed px-2 py-2 text-xs",
      "min-w-0 flex-1 truncate",
      "text-muted-foreground",
      "text-muted-foreground",
    )
  };
  let percent = Signal::derive(move || i64::from(percent_of(state.get())));
  let tone = Signal::derive(move || tone_of(state.get()));
  // 状态文字走闭包：切语言 / 状态变化都跟着更新，且始终可见（不只靠颜色）。
  let state_text = move || match state.get() {
    FileRowState::Uploading(p) => format!("{}%", p.min(100)),
    FileRowState::Done => t("common.done-short"),
    FileRowState::Error => t("common.failed-short"),
  };
  let progress_label = TextValue::from(name.clone());
  view! {
    <div class=row_class data-state=move || attr_of(state.get())>
      <span class=name_class>{name}</span>
      {size.map(|s| view! { <span class=size_class>{s}</span> })}
      <Progress value=percent tone=tone label=progress_label class="w-24 shrink-0" />
      <span class=state_class>{state_text}</span>
      // 重试按钮只在失败且给了回调时出现，与状态文字并列（不只靠红色进度条暗示）。
      {move || {
        let cb = on_retry?;
        matches!(state.get(), FileRowState::Error)
          .then(|| {
            let label = retry_label.clone();
            view! {
              <Button
                variant=Variant::Outline
                size=Size::Xs
                on_click=Callback::new(move |_| cb.run(()))
              >
                {move || label.get()}
              </Button>
            }
          })
      }}
    </div>
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn percent_is_clamped_and_error_keeps_a_partial_bar() {
    assert_eq!(percent_of(FileRowState::Uploading(45)), 45);
    assert_eq!(percent_of(FileRowState::Uploading(200)), 100);
    assert_eq!(percent_of(FileRowState::Done), 100);
    // 失败不能满格（会被读成完成），也不能是空条。
    let err = percent_of(FileRowState::Error);
    assert!(err > 0 && err < 100);
  }

  #[test]
  fn tone_and_attr_follow_state() {
    assert_eq!(tone_of(FileRowState::Uploading(1)), ProgressTone::Accent);
    assert_eq!(tone_of(FileRowState::Done), ProgressTone::Green);
    assert_eq!(tone_of(FileRowState::Error), ProgressTone::Danger);
    assert_eq!(attr_of(FileRowState::Error), "error");
  }
}
