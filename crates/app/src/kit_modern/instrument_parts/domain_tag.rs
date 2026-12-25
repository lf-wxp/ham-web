use leptos::prelude::*;

use crate::ui::Badge;

/// 监看上方的领域符号或单位，不随界面语言翻译。
#[component]
pub fn ModernDomainTag(text: &'static str) -> impl IntoView {
  view! { <Badge class="md-domain-tag md-mono">{text}</Badge> }
}
