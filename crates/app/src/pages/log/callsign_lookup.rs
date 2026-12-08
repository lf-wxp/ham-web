//! 在线呼号查询：两套皮肤共用的请求、加载态与提示。
//!
//! 之前现代风与像素风各写一份（连 `CallsignInfo` 都各一份），修一处漏一处；
//! 这里同时处理「请求在途时用户改了呼号」的竞态：旧呼号的资料不能写进新记录。

use leptos::prelude::*;
use leptos::task::spawn_local;

use crate::data;
use crate::i18n::t;

use super::form_state::LogFormState;

/// `/api/callsign` 返回的呼号资料（仅取需要字段）。
#[derive(serde::Deserialize, Clone)]
struct CallsignInfo {
  name: String,
  grid: String,
  qth: String,
}

/// 查询按钮的加载态、提示文案与触发回调。
#[derive(Clone, Copy)]
pub(super) struct CallsignLookup {
  pub(super) loading: RwSignal<bool>,
  pub(super) message: RwSignal<Option<String>>,
  pub(super) run: Callback<()>,
}

/// 在组件体里调用一次。
pub(super) fn use_callsign_lookup(form: LogFormState) -> CallsignLookup {
  let loading = RwSignal::new(false);
  let message = RwSignal::new(None::<String>);
  // 上一次查询的呼号：用户一改呼号（或保存 / 取消把表单清空），旧提示就不再适用。
  let last_call = RwSignal::new(None::<String>);
  Effect::new(move |_| {
    let current = form.callsign.get().trim().to_uppercase();
    if last_call.with_untracked(|c| c.as_deref() != Some(current.as_str())) {
      crate::debounced::set_if_changed(message, None);
    }
  });

  let run = Callback::new(move |()| {
    let call = form.callsign.get_untracked().trim().to_uppercase();
    if call.len() < 3 {
      crate::ui::push_error(t("log.enter-a-full-callsign"));
      return;
    }
    last_call.set(Some(call.clone()));
    loading.set(true);
    message.set(None);
    // 呼号是用户输入，必须编码后再拼进查询串：含 `&` / `#` / `?` / 空格时会截断 URL
    // 或凭空多出查询参数。
    let url = format!(
      "/api/callsign?callsign={}",
      crate::util::encode_uri_component(&call)
    );
    spawn_local(async move {
      let result = data::fetch_external_json::<CallsignInfo>(&url).await;
      // 请求在途时用户可能改了呼号：旧呼号的资料不能写进新记录，直接丢弃。
      if form.callsign.get_untracked().trim().to_uppercase() != call {
        loading.set(false);
        return;
      }
      match result {
        Ok(info) => {
          // 异步续体不在响应式上下文里：只判断「用户还没自己填」，走 untracked。
          if form.name.get_untracked().trim().is_empty() {
            form.name.set(info.name);
          }
          if form.gridsquare.get_untracked().trim().is_empty() {
            form.gridsquare.set(info.grid);
          }
          if form.qth.get_untracked().trim().is_empty() {
            form.qth.set(info.qth);
          }
          message.set(Some(t("log.name-grid-qth-filled")));
        }
        Err(_) => message.set(Some(t("log.lookup-failed-or-no"))),
      }
      loading.set(false);
    });
  });

  CallsignLookup {
    loading,
    message,
    run,
  }
}
