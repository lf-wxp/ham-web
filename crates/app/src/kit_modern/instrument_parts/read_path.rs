use leptos::prelude::*;

use crate::i18n::t;

/// 编号、界面词条键、编号色相。只有文字随语言变化。
pub type ReadPathItem = (&'static str, &'static str, &'static str);

/// 窄屏排法由内容决定：两步并排、三步并排、四步两两对读、长词三步在手机上逐行、四问两两对读。
#[derive(Clone, Copy)]
pub enum ReadPath {
  /// 两步（选支撑 → 过四关）：窄屏两列等宽，不留下空列。
  TwoSteps(&'static [ReadPathItem; 2]),
  Steps(&'static [ReadPathItem; 3]),
  /// 四步同样各自描边，窄屏排成两列两行，避免三列轨道里落单。
  FourSteps(&'static [ReadPathItem; 4]),
  LongSteps(&'static [ReadPathItem; 3]),
  Questions(&'static [ReadPathItem; 4]),
}

/// 只提示阅读顺序，不提供跳转；窄屏收起可见标签时保留列表的无障碍名。
#[component]
pub fn ModernReadPath(path: ReadPath) -> impl IntoView {
  let (variant, items): (_, &[ReadPathItem]) = match path {
    ReadPath::TwoSteps(items) => ("two-steps", items),
    ReadPath::Steps(items) => ("steps", items),
    ReadPath::FourSteps(items) => ("four-steps", items),
    ReadPath::LongSteps(items) => ("long-steps", items),
    ReadPath::Questions(items) => ("questions", items),
  };
  let aria = move || match path {
    ReadPath::TwoSteps(_)
    | ReadPath::Steps(_)
    | ReadPath::FourSteps(_)
    | ReadPath::LongSteps(_) => t("knowledge.fl-readpath-aria"),
    ReadPath::Questions(_) => t("knowledge.pol-readpath-aria"),
  };
  view! {
    <div class="md-readpath" data-variant=variant role="list" aria-label=aria>
      <span class="md-readpath-label md-mono" aria-hidden="true">
        {move || t("knowledge.pol-readpath-label")}
      </span>
      {items
        .iter()
        .map(|&(no, key, tone)| {
          view! {
            <span role="listitem" data-tone=tone>
              <b class="md-mono">{no}</b>
              {move || t(key)}
            </span>
          }
        })
        .collect_view()}
    </div>
  }
}
