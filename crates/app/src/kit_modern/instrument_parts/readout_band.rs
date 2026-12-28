use leptos::either::EitherOf3;
use leptos::prelude::*;

use crate::i18n::{t, tp_around};
use crate::ui::TextValue;

/// 读数带一格的值：静态数字串，或随语言重算的文本（如含小数的标准电压）。
enum ReadingValue {
  Static(String),
  Live(TextValue),
}

/// 读数保留增益等量值的符号和小数；单位、标签和小注独立响应语言与词典加载。
pub struct BandReading {
  value: ReadingValue,
  unit: Option<TextValue>,
  label: TextValue,
  note: TextValue,
}

impl BandReading {
  pub fn new(value: impl ToString, label: TextValue, note: impl Into<TextValue>) -> Self {
    Self {
      value: ReadingValue::Static(value.to_string()),
      unit: None,
      label,
      note: note.into(),
    }
  }

  /// 读数本身就是本地化文本时用（如 `13.8V` 在 es 显示 `13,8 V`），切换语言同步更新。
  pub fn live(value: impl Into<TextValue>, label: TextValue, note: impl Into<TextValue>) -> Self {
    Self {
      value: ReadingValue::Live(value.into()),
      unit: None,
      label,
      note: note.into(),
    }
  }

  /// 数字单独排版，量词仍按同一计数词条选取单复数。
  pub fn counted(
    count: usize,
    unit_key: &'static str,
    label: TextValue,
    note: impl Into<TextValue>,
  ) -> Self {
    Self::new(count, label, note).with_unit(Signal::derive(move || count_unit(unit_key, count)))
  }

  pub fn with_unit(mut self, unit: impl Into<TextValue>) -> Self {
    self.unit = Some(unit.into());
    self
  }
}

/// 计数词条里量词所在的半段（`{} 项` → `项`、`{} items` → `items`，复数按 `count` 选）。
///
/// 读数带内部的 [`BandReading::counted`] 与需要自定义合计数的页面（如天线农场规划的 `3+3`）
/// 共用这一处拆分，不各自再写一遍 `tp_around(...).1.trim()`。
pub(crate) fn count_unit(key: &str, count: usize) -> String {
  tp_around(key, count).1.trim().to_owned()
}

/// 同行、堆叠两种彩色列表，以及大号数字、带单位量值、标签在前的中性读数。
#[derive(Clone, Copy)]
pub enum ReadoutLayout {
  Inline,
  Stacked,
  Large,
  /// 紧凑排印用等宽单位，收紧多行小注的行距，不改变格内距。
  Measured {
    compact: bool,
  },
  LabelFirst,
}

/// 四项等权的规模读数；标签优先时同步调整朗读顺序，不能只用 CSS 换行序。
/// `tones` 可换四格的色序（默认 `蓝 / 行动橙 / 金 / 绿`），不传时沿用共享色序。
/// 行内 / 堆叠默认带列表语义；其它版式要列表语义（`role="list"` + `aria-label` +
/// 子项 `role="listitem"`）时传 `list_label`。
#[component]
pub fn ModernReadoutBand(
  layout: ReadoutLayout,
  #[prop(optional_no_strip)] tones: Option<[&'static str; 4]>,
  #[prop(optional, into)] list_label: Option<TextValue>,
  readings: [BandReading; 4],
) -> impl IntoView {
  let variant = match layout {
    ReadoutLayout::Inline => "inline",
    ReadoutLayout::Stacked => "stacked",
    ReadoutLayout::Large => "large",
    ReadoutLayout::Measured { .. } => "measured",
    ReadoutLayout::LabelFirst => "label-first",
  };
  let tone_list = tones.unwrap_or(["blue", "accent", "gold", "green"]);
  let default_list = matches!(layout, ReadoutLayout::Inline | ReadoutLayout::Stacked);
  let list = default_list || list_label.is_some();
  let default_aria = default_list && list_label.is_none();
  let mono_value = !matches!(layout, ReadoutLayout::Measured { .. });
  let compact = matches!(layout, ReadoutLayout::Measured { compact: true });
  let label_class = match layout {
    ReadoutLayout::LabelFirst => "md-label",
    _ => "md-readout-band-label",
  };
  view! {
    <div
      class="md-readout-band"
      data-layout=variant
      data-compact=compact.then_some("")
      role=list.then_some("list")
      aria-label=move || {
        if let Some(label) = list_label.as_ref() {
          let text = label.get();
          (!text.is_empty()).then_some(text)
        } else {
          default_aria.then(|| t("knowledge.fl-readout-aria"))
        }
      }
    >
      {readings
        .into_iter()
        .zip(tone_list)
        .map(|(reading, tone)| {
          let BandReading { value, unit, label, note } = reading;
          let number = match value {
            ReadingValue::Static(text) => {
              view! { <b class=mono_value.then_some("md-mono")>{text}</b> }.into_any()
            }
            ReadingValue::Live(text) => {
              view! { <b class=mono_value.then_some("md-mono")>{move || text.get()}</b> }.into_any()
            }
          };
          let label = view! { <span class=label_class>{move || label.get()}</span> };
          let main = match layout {
            ReadoutLayout::LabelFirst => EitherOf3::A((label, number)),
            ReadoutLayout::Measured { .. } => {
              let value = view! {
                <div class="md-readout-band-value">
                  {number}
                  {unit.map(|unit| view! {
                    <span class=compact.then_some("md-mono")>{move || unit.get()}</span>
                  })}
                </div>
              };
              EitherOf3::B((value, label))
            }
            _ => EitherOf3::C((number, label)),
          };
          view! {
            <div role=list.then_some("listitem") data-tone=tone>
              {main}
              <i>{move || note.get()}</i>
            </div>
          }
        })
        .collect_view()}
    </div>
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn units_follow_count_phrases() {
    assert_eq!(count_unit("knowledge.an-type-count", 21), "型");
    assert_eq!(count_unit("knowledge.an-family-count", 6), "族");
    assert_eq!(count_unit("exam.formula-item-count", 6), "条");
    assert_eq!(count_unit("exam.formula-item-count", 4), "条");
    assert_eq!(count_unit("knowledge.an-type-count", 5), "型");
    assert_eq!(count_unit("learning.exam-schedule-count-checks", 6), "项");
  }

  #[test]
  fn values_keep_sign_and_fraction() {
    let reading = BandReading::new("+2.5", TextValue::default(), "").with_unit("dB");
    match &reading.value {
      ReadingValue::Static(value) => assert_eq!(value, "+2.5"),
      ReadingValue::Live(_) => panic!("new() 应保留静态读数"),
    }
    let live = BandReading::live(
      TextValue::i18n("knowledge.el-origin-label"),
      TextValue::default(),
      "",
    );
    assert!(matches!(live.value, ReadingValue::Live(_)));
  }
}
