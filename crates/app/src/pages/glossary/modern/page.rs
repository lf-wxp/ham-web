//! 现代风术语表入口：异步加载词条后渲染检索台，数据未到时铺骨架。

use leptos::prelude::*;

use super::glossary::ModernGlossary;
use super::skeleton::ModernGlossarySkeleton;
use crate::data;

#[component]
pub(crate) fn ModernGlossaryPage() -> impl IntoView {
  let glossary = LocalResource::new(data::load_glossary);
  move || match glossary.get() {
    Some(g) => view! { <ModernGlossary entries=g.entries() /> }.into_any(),
    None => view! { <ModernGlossarySkeleton /> }.into_any(),
  }
}
