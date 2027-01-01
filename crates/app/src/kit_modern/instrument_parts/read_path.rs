use leptos::prelude::*;

use crate::i18n::t;
use crate::ui::TextValue;

/// 编号、界面词条键、编号色相。只有文字随语言变化。
pub type ReadPathItem = (&'static str, &'static str, &'static str);

/// 编号、已解析文案、编号色相。给步骤词名这类不走界面词典的标签用。
pub type ReadPathTextItem = (&'static str, fn() -> String, &'static str);

/// 列表项文案来源：界面词典键或调用方按界面语言给出的函数。
#[derive(Clone, Copy)]
enum ReadPathLabel {
  Key(&'static str),
  Text(fn() -> String),
}

/// 窄屏排法由内容决定：两步并排、三步并排、四步两两对读、长词三步在手机上逐行、四问两两对读。
#[derive(Clone, Copy)]
pub enum ReadPath {
  /// 两步（选支撑 → 过四关）：窄屏两列等宽，不留下空列。
  TwoSteps(&'static [ReadPathItem; 2]),
  Steps(&'static [ReadPathItem; 3]),
  /// 四步同样各自描边，窄屏排成两列两行，避免三列轨道里落单。
  FourSteps(&'static [ReadPathItem; 4]),
  /// 四步文案已由调用方按界面语言解析，避免再开与既有中文释义重复的词条。
  FourStepsText(&'static [ReadPathTextItem; 4]),
  LongSteps(&'static [ReadPathItem; 3]),
  Questions(&'static [ReadPathItem; 4]),
}

/// 只提示阅读顺序，不提供跳转；窄屏收起可见标签时保留列表的无障碍名。
///
/// 默认可见标签为 `knowledge.pol-readpath-label`；页面需要沿用其它读法标签时用 `label` 覆盖
/// （仍走 `TextValue::i18n`，切语言同步）。
#[component]
pub fn ModernReadPath(path: ReadPath, #[prop(optional)] label: Option<TextValue>) -> impl IntoView {
  let label = label.unwrap_or_else(|| TextValue::i18n("knowledge.pol-readpath-label"));
  let aria = move || match path {
    ReadPath::TwoSteps(_)
    | ReadPath::Steps(_)
    | ReadPath::FourSteps(_)
    | ReadPath::FourStepsText(_)
    | ReadPath::LongSteps(_) => t("knowledge.fl-readpath-aria"),
    ReadPath::Questions(_) => t("knowledge.pol-readpath-aria"),
  };
  let variant = match path {
    ReadPath::TwoSteps(_) => "two-steps",
    ReadPath::Steps(_) => "steps",
    ReadPath::FourSteps(_) | ReadPath::FourStepsText(_) => "four-steps",
    ReadPath::LongSteps(_) => "long-steps",
    ReadPath::Questions(_) => "questions",
  };
  let items: Vec<(&'static str, ReadPathLabel, &'static str)> = match path {
    ReadPath::TwoSteps(items) => items
      .iter()
      .map(|&(no, key, tone)| (no, ReadPathLabel::Key(key), tone))
      .collect(),
    ReadPath::Steps(items) | ReadPath::LongSteps(items) => items
      .iter()
      .map(|&(no, key, tone)| (no, ReadPathLabel::Key(key), tone))
      .collect(),
    ReadPath::FourSteps(items) | ReadPath::Questions(items) => items
      .iter()
      .map(|&(no, key, tone)| (no, ReadPathLabel::Key(key), tone))
      .collect(),
    ReadPath::FourStepsText(items) => items
      .iter()
      .map(|&(no, text, tone)| (no, ReadPathLabel::Text(text), tone))
      .collect(),
  };
  view! {
    <div class="md-readpath" data-variant=variant role="list" aria-label=aria>
      <span class="md-readpath-label md-mono" aria-hidden="true">
        {move || label.get()}
      </span>
      {items
        .into_iter()
        .map(|(no, label, tone)| {
          view! {
            <span role="listitem" data-tone=tone>
              <b class="md-mono">{no}</b>
              {move || match label {
                ReadPathLabel::Key(key) => t(key),
                ReadPathLabel::Text(text) => text(),
              }}
            </span>
          }
        })
        .collect_view()}
    </div>
  }
}
