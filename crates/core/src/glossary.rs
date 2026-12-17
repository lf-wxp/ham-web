//! 术语表（`data/glossary/` 下按一级分类拆分为多个 JSON）：业余无线电常用术语、英文缩写与通俗解释。
//!
//! 文件为 JSON 对象，key 为术语（中文名称或缩写本身），value 支持两种写法：
//!
//! ```json
//! {
//!   "驻波比": {
//!     "abbr": "SWR",
//!     "en": "Standing Wave Ratio",
//!     "category": "天线",
//!     "desc": "衡量天线和连接线配合得好不好的指标",
//!     "aliases": ["电压驻波比"],
//!     "see": "反射系数",
//!     "inject": true
//!   },
//!   "旧写法": "只有解释文本，等价于 { \"desc\": …, \"inject\": true }"
//! }
//! ```
//!
//! - `category` 取一级分类 key（见 [`crate::categories::TOP_CATEGORIES`]），缺省归入「其他」；
//! - `inject` 为 `true` 的词条会被 `enhance-explanations` 注入到解析中首次出现的位置，默认 `false`；
//! - 词条顺序即文件顺序（术语长度相同时的注入优先级依赖该顺序）。

use std::collections::HashSet;
use std::fmt;

use serde::de::{MapAccess, Visitor};
use serde::{Deserialize, Deserializer};

use crate::categories::{TOP_CATEGORIES, top_category};

/// 未指定或未知分类时的归类名称。
pub const OTHER_CATEGORY: &str = "其他";

/// 一个术语条目。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct GlossaryEntry {
  /// 术语（中文名称或缩写本身）。
  pub term: String,
  /// 英文缩写，如 `SWR`。
  pub abbr: Option<String>,
  /// 英文全称，如 `Standing Wave Ratio`。
  pub en: Option<String>,
  /// 一级分类 key，如 `天线`。
  pub category: Option<String>,
  /// 通俗解释。
  pub desc: String,
  /// 别名（仅用于搜索与展示）。
  pub aliases: Vec<String>,
  /// 参见的其他术语。
  pub see: Option<String>,
  /// 是否用于解析术语注入。
  pub inject: bool,
  /// 是否属于「常用」词条；`false` 表示全量补充的冷门项（默认 `true`）。
  pub common: bool,
}

impl GlossaryEntry {
  /// 英文缩写：优先 `abbr`，术语本身为 ASCII（如 `QRM`、`73`）时返回术语。
  #[must_use]
  pub fn abbreviation(&self) -> Option<&str> {
    self
      .abbr
      .as_deref()
      .or_else(|| self.term.is_ascii().then_some(self.term.as_str()))
  }

  /// 分类 key，未指定时为 [`OTHER_CATEGORY`]。
  #[must_use]
  pub fn category_key(&self) -> &str {
    self
      .category
      .as_deref()
      .filter(|c| top_category(c).is_some())
      .unwrap_or(OTHER_CATEGORY)
  }

  /// 搜索匹配度（越小越相关），不匹配返回 `None`。`query_lower` 需已 trim 并转小写。
  ///
  /// 0：术语/缩写/别名完全相同；1：前缀匹配；2：包含于术语/缩写/别名/英文全称；3：包含于解释。
  #[must_use]
  pub fn match_rank(&self, query_lower: &str) -> Option<u8> {
    if query_lower.is_empty() {
      return Some(0);
    }
    let names = std::iter::once(self.term.as_str())
      .chain(self.abbr.as_deref())
      .chain(self.aliases.iter().map(String::as_str));
    let mut best: Option<u8> = None;
    for name in names {
      let name = name.to_lowercase();
      let rank = if name == query_lower {
        0
      } else if name.starts_with(query_lower) {
        1
      } else if name.contains(query_lower) {
        2
      } else {
        continue;
      };
      best = Some(best.map_or(rank, |b| b.min(rank)));
    }
    best
      .or_else(|| {
        self
          .en
          .as_deref()
          .filter(|en| en.to_lowercase().contains(query_lower))
          .map(|_| 2)
      })
      .or_else(|| self.desc.to_lowercase().contains(query_lower).then_some(3))
  }
}

#[derive(Deserialize)]
#[serde(untagged)]
enum RawEntry {
  Text(String),
  Full(RawFields),
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct RawFields {
  #[serde(default)]
  abbr: Option<String>,
  #[serde(default)]
  en: Option<String>,
  #[serde(default)]
  category: Option<String>,
  desc: String,
  #[serde(default)]
  aliases: Vec<String>,
  #[serde(default)]
  see: Option<String>,
  #[serde(default)]
  inject: bool,
  #[serde(default = "default_common")]
  common: bool,
}

/// `common` 字段缺省值：`true`。
const fn default_common() -> bool {
  true
}

impl RawEntry {
  fn into_entry(self, term: String) -> GlossaryEntry {
    match self {
      Self::Text(desc) => GlossaryEntry {
        term,
        abbr: None,
        en: None,
        category: None,
        desc,
        aliases: Vec::new(),
        see: None,
        inject: true,
        common: true,
      },
      Self::Full(f) => GlossaryEntry {
        term,
        abbr: f.abbr,
        en: f.en,
        category: f.category,
        desc: f.desc,
        aliases: f.aliases,
        see: f.see,
        inject: f.inject,
        common: f.common,
      },
    }
  }
}

/// 术语表（保持文件中的词条顺序）。
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct Glossary {
  entries: Vec<GlossaryEntry>,
}

impl<'de> Deserialize<'de> for Glossary {
  fn deserialize<D: Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
    struct GlossaryVisitor;

    impl<'de> Visitor<'de> for GlossaryVisitor {
      type Value = Glossary;

      fn expecting(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str("an object of `term: description | { desc, abbr, en, category, … }`")
      }

      fn visit_map<A: MapAccess<'de>>(self, mut map: A) -> Result<Glossary, A::Error> {
        let mut entries = Vec::with_capacity(map.size_hint().unwrap_or(0));
        while let Some((term, raw)) = map.next_entry::<String, RawEntry>()? {
          entries.push(raw.into_entry(term));
        }
        Ok(Glossary { entries })
      }
    }

    deserializer.deserialize_map(GlossaryVisitor)
  }
}

const FULL_WIDTH_PARENS: [char; 2] = ['（', '）'];

impl Glossary {
  /// 合并多个术语表（词条按传入顺序拼接，保持各文件内部顺序）。
  #[must_use]
  pub fn merged(parts: impl IntoIterator<Item = Glossary>) -> Self {
    let mut entries = Vec::new();
    for part in parts {
      entries.extend(part.entries);
    }
    Self { entries }
  }

  /// 全部词条。
  #[must_use]
  pub fn entries(&self) -> &[GlossaryEntry] {
    &self.entries
  }

  /// 按术语查找。
  #[must_use]
  pub fn get(&self, term: &str) -> Option<&GlossaryEntry> {
    self.entries.iter().find(|e| e.term == term)
  }

  /// 用于解析注入的 `(术语, 解释)` 列表，保持文件顺序。
  #[must_use]
  pub fn inject_pairs(&self) -> Vec<(String, String)> {
    self
      .entries
      .iter()
      .filter(|e| e.inject)
      .map(|e| (e.term.clone(), e.desc.clone()))
      .collect()
  }

  /// 校验数据，返回问题列表（为空表示通过）。
  #[must_use]
  pub fn validate(&self) -> Vec<String> {
    let mut problems = Vec::new();
    let mut seen = HashSet::new();
    let terms: HashSet<&str> = self.entries.iter().map(|e| e.term.as_str()).collect();

    for e in &self.entries {
      let t = &e.term;
      if t.trim().is_empty() || t.trim() != t {
        problems.push(format!("术语「{t}」为空或首尾含空白"));
      }
      if !seen.insert(t.as_str()) {
        problems.push(format!("术语「{t}」重复"));
      }
      if e.desc.trim().is_empty() {
        problems.push(format!("「{t}」缺少解释 desc"));
      }
      if e.desc.contains(FULL_WIDTH_PARENS) {
        problems.push(format!("「{t}」的解释含全角括号，会与注入格式冲突"));
      }
      if e.inject && e.desc.contains(['(', ')']) {
        problems.push(format!("「{t}」参与注入，解释中不能含括号"));
      }
      if let Some(c) = e.category.as_deref()
        && top_category(c).is_none()
      {
        problems.push(format!("「{t}」的分类「{c}」不存在"));
      }
      if let Some(see) = &e.see
        && (see == t || !terms.contains(see.as_str()))
      {
        problems.push(format!("「{t}」参见的「{see}」不存在"));
      }
      for (field, value) in [("abbr", &e.abbr), ("en", &e.en)] {
        if value
          .as_deref()
          .is_some_and(|v| v.trim().is_empty() || v.trim() != v)
        {
          problems.push(format!("「{t}」的 {field} 为空或首尾含空白"));
        }
      }
    }
    problems
  }
}

/// 术语在每个题库里出现的题数（术语表卡片底部的「题库出现：A 类 3」）。
///
/// `haystacks` 是各题库每道题的检索文本，须已转小写（`QuestionItem::search_text`）；
/// 术语在这里转小写后按子串匹配，同一题里出现多次只算一次。
#[must_use]
pub fn bank_hits<B: Copy>(term: &str, haystacks: &[(B, Vec<String>)]) -> Vec<(B, usize)> {
  let needle = term.to_lowercase();
  haystacks
    .iter()
    .map(|(bank, texts)| {
      let n = texts.iter().filter(|t| t.contains(needle.as_str())).count();
      (*bank, n)
    })
    .collect()
}

/// 术语表页显示的一级分类（按 [`TOP_CATEGORIES`] 顺序，排除「用语」——那组归 `/q-code`）。
///
/// 返回的 key 与 [`GlossaryEntry::category_key`] 一致；两套皮肤共用同一份分类口径。
pub fn page_categories() -> impl Iterator<Item = &'static crate::categories::TopCategory> {
  TOP_CATEGORIES
    .iter()
    .filter(|c| c.key != crate::qcode::SLANG_CATEGORY)
}

/// 术语表当前范围（`base`）：排除「用语」分类；`abbr_only` 为真时只保留有英文缩写的词条。
///
/// 返回 `entries` 的原表下标，保持原序。分类计数按这份范围统计，所以切换「只看英文缩写」
/// 时分类索引上的数字与结果条的分母同步变化。
#[must_use]
pub fn page_base_indices(entries: &[GlossaryEntry], abbr_only: bool) -> Vec<usize> {
  entries
    .iter()
    .enumerate()
    .filter(|(_, e)| e.category_key() != crate::qcode::SLANG_CATEGORY)
    .filter(|(_, e)| !abbr_only || e.abbreviation().is_some())
    .map(|(i, _)| i)
    .collect()
}

/// 在 [`page_base_indices`] 给出的范围里按分类（`None` = 全部）与关键字筛选。
///
/// 排序与像素风既有口径一致：匹配度（[`GlossaryEntry::match_rank`]）→ 一级分类顺序 → 原序。
/// `query_lower` 须已 trim 并转小写；空串表示全部命中。
#[must_use]
pub fn page_filtered_indices(
  entries: &[GlossaryEntry],
  base: &[usize],
  query_lower: &str,
  category: Option<&str>,
) -> Vec<usize> {
  let category_pos = |key: &str| {
    TOP_CATEGORIES
      .iter()
      .position(|c| c.key == key)
      .unwrap_or(TOP_CATEGORIES.len())
  };
  let mut ranked: Vec<(u8, usize, usize)> = base
    .iter()
    .copied()
    .filter_map(|i| {
      let e = &entries[i];
      if category.is_some_and(|cat| e.category_key() != cat) {
        return None;
      }
      Some((
        e.match_rank(query_lower)?,
        category_pos(e.category_key()),
        i,
      ))
    })
    .collect();
  ranked.sort_unstable();
  ranked.into_iter().map(|(_, _, i)| i).collect()
}

/// `data/glossary/` 下的分类文件名（不含扩展名），顺序与 [`glossary_files!`] 一致；
/// 前端按此列表运行时拉取 `/data/glossary/{name}.json`，不再嵌入 wasm。
pub const GLOSSARY_FILES: [&str; 10] = [
  "law",
  "frequency",
  "operation",
  "slang",
  "modulation",
  "equipment",
  "antenna",
  "propagation",
  "basics",
  "safety",
];

/// 按一级分类顺序列出 `data/glossary/` 下全部术语表文件内容。
///
/// 供 core 测试与前端（`ham-web-app`）复用，保证两侧加载的分类文件列表一致。
#[macro_export]
macro_rules! glossary_files {
  () => {
    [
      include_str!("../../../data/glossary/law.json"),
      include_str!("../../../data/glossary/frequency.json"),
      include_str!("../../../data/glossary/operation.json"),
      include_str!("../../../data/glossary/slang.json"),
      include_str!("../../../data/glossary/modulation.json"),
      include_str!("../../../data/glossary/equipment.json"),
      include_str!("../../../data/glossary/antenna.json"),
      include_str!("../../../data/glossary/propagation.json"),
      include_str!("../../../data/glossary/basics.json"),
      include_str!("../../../data/glossary/safety.json"),
    ]
  };
}

#[cfg(test)]
mod tests {
  use super::*;

  fn parse(json: &str) -> Glossary {
    serde_json::from_str(json).expect("valid glossary")
  }

  #[test]
  fn file_list_matches_embedded_files() {
    let embedded = crate::glossary_files!();
    assert_eq!(embedded.len(), GLOSSARY_FILES.len());
    for (name, text) in GLOSSARY_FILES.iter().zip(embedded) {
      let on_disk = std::fs::read_to_string(format!(
        "{}/../../data/glossary/{name}.json",
        env!("CARGO_MANIFEST_DIR")
      ))
      .expect("glossary file exists");
      assert_eq!(on_disk, text, "{name}.json 顺序与 glossary_files! 不一致");
    }
  }

  #[test]
  fn bank_hits_counts_questions_not_occurrences() {
    let banks = vec![
      (
        'A',
        vec!["驻波比 swr 与 swr 表".to_owned(), "天线增益".to_owned()],
      ),
      (
        'B',
        vec!["swr 过高".to_owned(), "swr".to_owned(), "电源".to_owned()],
      ),
      ('C', Vec::new()),
    ];
    // 术语按小写匹配；同一题出现两次只算一题；空题库也要占一项（卡片按题库逐个显示）。
    assert_eq!(bank_hits("SWR", &banks), vec![('A', 1), ('B', 2), ('C', 0)]);
    assert_eq!(
      bank_hits("天线", &banks),
      vec![('A', 1), ('B', 0), ('C', 0)]
    );
    assert_eq!(
      bank_hits("不存在", &banks),
      vec![('A', 0), ('B', 0), ('C', 0)]
    );
  }

  #[test]
  fn supports_legacy_and_structured_entries_in_order() {
    let g = parse(r#"{"b": "旧写法", "a": {"abbr": "A", "category": "天线", "desc": "新写法"}}"#);
    let terms: Vec<_> = g.entries().iter().map(|e| e.term.as_str()).collect();
    assert_eq!(terms, ["b", "a"]);
    assert!(g.entries()[0].inject);
    assert!(!g.entries()[1].inject);
    assert_eq!(
      g.inject_pairs(),
      vec![("b".to_owned(), "旧写法".to_owned())]
    );
    assert_eq!(g.get("a").and_then(GlossaryEntry::abbreviation), Some("A"));
  }

  #[test]
  fn ranks_matches() {
    let g = parse(
      r#"{"驻波比": {"abbr": "SWR", "en": "Standing Wave Ratio", "category": "天线", "desc": "匹配程度"}}"#,
    );
    let e = &g.entries()[0];
    assert_eq!(e.match_rank("swr"), Some(0));
    assert_eq!(e.match_rank("驻波"), Some(1));
    assert_eq!(e.match_rank("wave"), Some(2));
    assert_eq!(e.match_rank("匹配"), Some(3));
    assert_eq!(e.match_rank("天调"), None);
  }

  #[test]
  fn validation_reports_problems() {
    let g = parse(r#"{"x": {"category": "不存在", "desc": "（坏）", "see": "y"}}"#);
    assert_eq!(g.validate().len(), 3);
  }

  /// 从 `data/glossary/` 目录加载并合并全部分类文件。
  fn project_glossary() -> Glossary {
    Glossary::merged(
      glossary_files!()
        .iter()
        .map(|s| serde_json::from_str(s).expect("valid glossary category file")),
    )
  }

  #[test]
  fn project_glossary_is_valid() {
    let g = project_glossary();
    let problems = g.validate();
    assert!(problems.is_empty(), "{problems:#?}");
    assert!(g.entries().len() >= 300);
    let uncategorized: Vec<_> = g
      .entries()
      .iter()
      .filter(|e| e.category.is_none())
      .map(|e| &e.term)
      .collect();
    assert!(uncategorized.is_empty(), "缺少分类：{uncategorized:?}");
  }

  #[test]
  fn slang_marks_common_subset() {
    let g = project_glossary();
    let slang: Vec<_> = g
      .entries()
      .iter()
      .filter(|e| e.category_key() == "用语")
      .collect();
    let common = slang.iter().filter(|e| e.common).count();
    let extra = slang.len() - common;
    // 「常用」是核心子集，「全量」为补充项
    assert!(common > 0, "应有常用简语");
    assert!(extra > 0, "应有全量补充简语");
  }

  #[test]
  fn page_filter_excludes_slang_and_honours_abbr_only() {
    let g = parse(
      r#"{
        "驻波比": {"abbr": "SWR", "category": "天线", "desc": "匹配程度"},
        "QRM": {"abbr": "QRM", "category": "用语", "desc": "人为干扰"},
        "SWR": {"category": "天线", "desc": "驻波比的英文缩写"},
        "有源振子": {"category": "天线", "desc": "天线中直接接馈线的振子"}
      }"#,
    );
    let entries = g.entries();
    let base = page_base_indices(entries, false);
    assert_eq!(base.len(), 3);
    assert!(!base.contains(&1), "「用语」分类不属于术语表");
    let abbr = page_base_indices(entries, true);
    assert_eq!(abbr, vec![0, 2], "只看英文缩写：无缩写的「有源振子」被排除");
  }

  #[test]
  fn page_filter_sorts_by_rank_category_then_order() {
    let g = parse(
      r#"{
        "频率": {"abbr": "f", "category": "基础", "en": "Frequency", "desc": "每秒振荡次数"},
        "频率划分": {"category": "法规", "desc": "划分表"},
        "谐振": {"category": "法规", "en": "Resonance", "desc": "感抗与容抗相等"},
        "驻波比": {"abbr": "SWR", "category": "安装", "desc": "匹配程度"},
        "天线": {"category": "天线", "desc": "高频电流与电磁波的转换"}
      }"#,
    );
    let entries = g.entries();
    let base = page_base_indices(entries, false);
    // 完全相同（频率）→ 前缀（频率划分）→ 未命中排除
    let hit = page_filtered_indices(entries, &base, "频率", None);
    assert_eq!(hit, vec![0, 1]);
    // 空查询全部 rank 0：按一级分类顺序（法规 → 天线 → 基础 → 其他）重排，同分类保原序。
    let all = page_filtered_indices(entries, &base, "", None);
    assert_eq!(all, vec![1, 2, 4, 0, 3]);
    let law = page_filtered_indices(entries, &base, "", Some("法规"));
    assert_eq!(law, vec![1, 2]);
    // 英文全称（包含）也命中：Resonance
    let en = page_filtered_indices(entries, &base, "reson", None);
    assert_eq!(en, vec![2]);
  }

  #[test]
  fn project_glossary_counts_match_redesign_snapshot() {
    let g = project_glossary();
    let entries = g.entries();
    let base = page_base_indices(entries, false);
    assert_eq!(base.len(), 359);
    assert_eq!(page_base_indices(entries, true).len(), 170);
    assert_eq!(page_categories().count(), 9);
    assert!(
      page_filtered_indices(entries, &base, "", None).len() == 359,
      "空查询应返回全部术语"
    );
  }
}
