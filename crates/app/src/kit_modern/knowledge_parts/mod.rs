//! 知识页的概念与操作面板。各页负责把领域元数据对应到正文，组件只负责呈现。

mod concept_card;
mod concepts_panel;
mod domain_tips_panel;
mod note_row;
mod numbered_tips;
mod ops_panel;
mod shared;
mod tip_fields;

pub use concept_card::{ConceptCardData, ConceptClasses, ModernConceptCard};
pub use concepts_panel::{ConceptReadout, ModernConceptsPanel};
pub use domain_tips_panel::{ModernDomainTipsPanel, TipMeta};
pub use note_row::{KeyedTipClasses, ModernKeyedTip};
pub use numbered_tips::ModernNumberedTips;
pub use ops_panel::ModernOpsPanel;
pub(crate) use shared::{
  concept_count_text, item_count_text, short_tip_count_text, tip_count_text, translated,
};
pub use tip_fields::ModernTipFields;
