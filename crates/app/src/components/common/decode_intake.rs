//! 单文件解码的收件口。失败时需要换录音或调整参数，错误提示不能替换输入区。

use leptos::prelude::*;

use super::{DecodeElapsed, ErrorState};
use crate::decode_session::DecodeSession;
use crate::i18n::t;
use crate::icons::{Icon, IconKind};
use crate::ui::{Button, Size, Variant};

/// 结果可能是一整幅图，收件口只订阅有无结果，不持有或复制结果本身。
pub struct DecodeIntakeState {
  processing: RwSignal<bool>,
  has_result: Signal<bool>,
  error: RwSignal<Option<String>>,
  worker: Option<WorkerProgress>,
}

#[derive(Clone, Copy)]
struct WorkerProgress {
  reading: RwSignal<bool>,
  elapsed_ms: RwSignal<u64>,
  cancel: Callback<()>,
}

impl DecodeIntakeState {
  /// 主线程解码只有一个忙态，不提供后台计时和取消。
  pub fn local<T: Send + Sync + 'static>(
    processing: RwSignal<bool>,
    result: RwSignal<Option<T>>,
    error: RwSignal<Option<String>>,
  ) -> Self {
    Self {
      processing,
      has_result: Signal::derive(move || result.with(Option::is_some)),
      error,
      worker: None,
    }
  }
}

impl<T: Send + Sync + 'static> From<DecodeSession<T>> for DecodeIntakeState {
  fn from(session: DecodeSession<T>) -> Self {
    Self {
      worker: Some(WorkerProgress {
        reading: session.reading,
        elapsed_ms: session.elapsed_ms,
        cancel: Callback::new(move |()| session.cancel()),
      }),
      ..Self::local(session.processing, session.result, session.error)
    }
  }
}

/// `children` 放文件选择区及随它一起收起的参数；常驻参数和解码结果留在页面上。
#[component]
pub fn DecodeIntake(
  #[prop(into)] state: DecodeIntakeState,
  #[prop(optional)] inline: bool,
  #[prop(optional)] cancel_size: Size,
  /// 处理期间的附注：APT 的文件名或 LRPT 的耗时提示。
  #[prop(optional, into)]
  note: Option<Signal<String>>,
  children: ChildrenFn,
) -> impl IntoView {
  let DecodeIntakeState {
    processing,
    has_result,
    error,
    worker,
  } = state;
  let can_select = move || !processing.get() && !has_result.get();
  let (layout, spinner, note_class) = if inline {
    (
      "flex flex-wrap items-center gap-3 py-8 text-sm text-muted-foreground",
      "size-6 animate-spin text-primary",
      "text-xs",
    )
  } else {
    (
      "flex flex-col items-center justify-center gap-3 py-8 text-sm text-muted-foreground",
      "size-8 animate-spin text-primary",
      "max-w-full truncate text-xs",
    )
  };

  view! {
    <Show when=can_select>{children()}</Show>
    <Show when=move || processing.get()>
      <div class=layout>
        <Icon kind=IconKind::Loader2 class=spinner />
        // 只播报阶段切换，避免每 200ms 的读数更新连带重读取消按钮。
        <span role="status">
          {move || match worker {
            Some(w) if w.reading.get() => t("tools.reading-file"),
            Some(_) => t("radio.decoding-in-the-background"),
            None => t("radio.decoding-please-wait"),
          }}
        </span>
        {move || {
          note
            .map(|text| text.get())
            .filter(|text| !text.is_empty())
            .map(|text| view! { <span class=note_class>{text}</span> })
        }}
        {worker.map(|w| view! {
          <DecodeElapsed ms=w.elapsed_ms />
          <Button variant=Variant::Outline size=cancel_size on_click=w.cancel>
            {move || t("exam.cancel")}
          </Button>
        })}
      </div>
    </Show>
    {move || error.get().map(|detail| view! {
      <ErrorState title=Signal::derive(move || t("radio.decoding-failed")) detail=detail />
    })}
  }
}
