//! 点对点表单只在点击预测时联网。任一字段被编辑后，已显示与在途的预测一起失效。

use ham_web_core::muf::forecast::{
  ForecastInputError, VoacapResponse, grid_unparseable, parse_month, parse_ssn, voacap_url,
};
use ham_web_core::voacap::HOURS_PER_DAY;
use leptos::prelude::*;
use leptos::task::spawn_local;

use crate::data::fetch_external_json;
use crate::i18n::{t, tf};
use crate::ui::{SelectOption, push_error};

#[derive(Clone)]
pub(super) enum Forecast {
  Idle,
  Loading,
  Ready(VoacapResponse),
  Failed,
}

/// 视图只能通过编辑回调写入，避免某一皮肤漏掉请求失效。
#[derive(Clone, Copy)]
pub(super) struct P2pField {
  pub value: ReadSignal<String>,
  pub on_change: Callback<String>,
  pub invalid: ReadSignal<bool>,
}

#[derive(Clone, Copy)]
pub(super) struct P2pState {
  pub tx: P2pField,
  pub rx: P2pField,
  pub month: P2pField,
  pub ssn: P2pField,
  pub hour: P2pField,
  pub forecast: RwSignal<Forecast>,
  pub loading: Signal<bool>,
  pub disabled: Signal<bool>,
  generation: StoredValue<u64>,
}

impl P2pState {
  pub fn new() -> Self {
    let generation = StoredValue::new(0_u64);
    let forecast = RwSignal::new(Forecast::Idle);
    let field = |initial: &str, parse: fn(&str) -> Option<String>| {
      let (value, set_value) = signal(initial.to_owned());
      let (invalid, set_invalid) = signal(false);
      P2pField {
        value,
        invalid,
        on_change: Callback::new(move |raw: String| {
          // 必须同步失效，不能只比较返回时的参数：改回原值也不应复活旧请求。
          generation.update_value(|n| *n = n.wrapping_add(1));
          forecast.set(Forecast::Idle);
          // 数字沿用原表单的限幅回显，清空或解析失败时保留原输入而不是上一次的值。
          let parsed = parse(&raw);
          set_invalid.set(parsed.is_none());
          set_value.set(parsed.unwrap_or(raw));
        }),
      }
    };
    let grid = |s: &str| (!grid_unparseable(s)).then(|| s.to_owned());
    let month = field("10", |s| parse_month(s).map(|n| n.to_string()));
    let ssn = field("100", |s| parse_ssn(s).map(|n| n.to_string()));
    Self {
      tx: field("", grid),
      rx: field("", grid),
      month,
      ssn,
      hour: field("", |s| Some(s.to_owned())),
      forecast,
      loading: Signal::derive(move || forecast.with(|f| matches!(f, Forecast::Loading))),
      disabled: Signal::derive(move || month.invalid.get() || ssn.invalid.get()),
      generation,
    }
  }

  fn begin(&self) -> Result<(u64, String), ForecastInputError> {
    let url = voacap_url(
      &self.tx.value.read_untracked(),
      &self.rx.value.read_untracked(),
      &self.month.value.read_untracked(),
      &self.ssn.value.read_untracked(),
      &self.hour.value.read_untracked(),
    )?;
    self.generation.update_value(|n| *n = n.wrapping_add(1));
    self.forecast.set(Forecast::Loading);
    Ok((self.generation.get_value(), url))
  }

  fn finish(&self, generation: u64, response: Option<VoacapResponse>) {
    // 卸载后 try_get_value 返回 None；旧请求也不能结束新请求的加载态。
    if self.generation.try_get_value() == Some(generation) {
      self
        .forecast
        .try_set(response.map_or(Forecast::Failed, Forecast::Ready));
    }
  }

  pub fn submit(self) {
    match self.begin() {
      Err(ForecastInputError::Grid) => push_error(t("radio.enter-maidenhead-grids-of")),
      // 数字框已标错并禁用提交；即使程序触发点击也不发送上一次的值。
      Err(ForecastInputError::Number) => {}
      Ok((generation, url)) => spawn_local(async move {
        let response = fetch_external_json::<VoacapResponse>(&url).await;
        self.finish(generation, response.ok());
      }),
    }
  }
}

pub(super) fn hour_options() -> Vec<SelectOption> {
  (0..HOURS_PER_DAY)
    .map(|h| SelectOption::new(h.to_string(), format!("{h:02}:00 UTC")))
    .collect()
}

pub(super) fn local_time_text(parts: &Option<[String; 3]>) -> String {
  match parts {
    Some([hour, minute, percent]) => tf("tools.local-time-at-the", &[hour, minute, percent]),
    None => t("tools.no-time-specified-estimated"),
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  fn ready_form() -> P2pState {
    let form = P2pState::new();
    form.tx.on_change.run("OM89".into());
    form.rx.on_change.run("IO91".into());
    form
  }

  fn response() -> VoacapResponse {
    let sample = ham_web_core::voacap::predict("OM89", "IO91", 10, 100.0).unwrap();
    serde_json::from_value(serde_json::to_value(sample).unwrap()).unwrap()
  }

  #[test]
  fn editing_any_field_clears_the_last_prediction_or_error() {
    Owner::new().with(|| {
      let form = ready_form();
      for field in [form.tx, form.rx, form.month, form.ssn, form.hour] {
        let original = field.value.get_untracked();
        for result in [Some(response()), None] {
          let (id, _) = form.begin().unwrap();
          form.finish(id, result);
          assert!(matches!(
            form.forecast.get_untracked(),
            Forecast::Ready(_) | Forecast::Failed
          ));
          field.on_change.run(if original.is_empty() {
            "0".into()
          } else {
            String::new()
          });
          assert!(matches!(form.forecast.get_untracked(), Forecast::Idle));
          field.on_change.run(original.clone());
        }
      }
    });
  }

  #[test]
  fn numeric_fields_show_clamped_values_but_keep_an_empty_edit() {
    Owner::new().with(|| {
      let form = ready_form();
      form.month.on_change.run("0".into());
      form.ssn.on_change.run("-1".into());
      assert_eq!(form.month.value.get_untracked(), "1");
      assert_eq!(form.ssn.value.get_untracked(), "0");
      for field in [form.month, form.ssn] {
        let original = field.value.get_untracked();
        field.on_change.run(String::new());
        assert!(form.disabled.get_untracked());
        assert_eq!(form.begin(), Err(ForecastInputError::Number));
        field.on_change.run(original);
      }
    });
  }

  #[test]
  fn late_responses_cannot_revive_after_edit_retry_or_unmount() {
    let owner = Owner::new();
    let form = owner.with(ready_form);
    let (old, _) = form.begin().unwrap();
    form.tx.on_change.run("BADX".into());
    assert_eq!(form.begin(), Err(ForecastInputError::Grid));
    form.tx.on_change.run("OM89".into());
    form.finish(old, Some(response()));
    assert!(matches!(form.forecast.get_untracked(), Forecast::Idle));
    let (new, _) = form.begin().unwrap();
    form.finish(old, None);
    assert!(form.loading.get_untracked());
    form.finish(new, Some(response()));
    form.finish(old, None);
    assert!(matches!(form.forecast.get_untracked(), Forecast::Ready(_)));
    let (retry, _) = form.begin().unwrap();
    assert!(form.loading.get_untracked());
    owner.cleanup();
    form.finish(retry, None);
    assert!(form.forecast.try_get_untracked().is_none());
  }
}
