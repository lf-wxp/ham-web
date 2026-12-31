//! 已收口的现代风视图：拦截重新手写的外壳，不限制业务数据、内部文案和真正不同的版式。

use std::path::Path;

use walkdir::WalkDir;

use super::{MAX_REPORT, require_dir, scanned_ok};
use markup::Tag;

#[path = "shared_views_markup.rs"]
mod markup;

const ROOTS: [(&str, &str); 4] = [
  ("crates/app/src/pages", "rs"),
  ("crates/app/src/components", "rs"),
  ("docs/design/modern/s9/src/pages", "js"),
  ("docs/design/modern/s9/src/fragments", "js"),
];

fn named(tag: &Tag<'_>, name: &str) -> bool {
  tag.attr(name).is_some_and(|value| !value.trim().is_empty())
}

fn fixed(tag: &Tag<'_>) -> bool {
  matches!(tag.attr("tabindex"), Some("0" | "{0}" | "Some(\"0\")"))
}

fn scroll_component(tag: &Tag<'_>, table: bool) -> Option<&'static str> {
  if !named(tag, "aria_label") {
    return Some(if table {
      "Table 的非空 aria_label"
    } else {
      "ScrollRegion 的非空 aria_label"
    });
  }
  // 限高表筛选后可能只剩一行，不能以 max-height 代替实际溢出。
  fixed(tag).then_some("ScrollRegion 的溢出检测，不固定 tabindex")
}

fn raw_table(path: &str, tags: &[Tag<'_>], i: usize) -> Option<&'static str> {
  let tag = &tags[i];
  if path.ends_with(".js") {
    // 不把 S9 专用编辑器、打印稿或设计说明中的表格当成重排表。
    let page = path.rsplit('/').next()?;
    let cards = matches!(page, "eme.js" | "pg_coordination.js" | "pg_balun.js")
      || (!path.ends_with("fragments/data-display/table.js")
        && (tag.attr("data-reflow").is_some() || tag.has_class("s9-table-reflow")));
    return cards.then_some("F.table");
  }
  // TableSection 自己负责裸表和 ScrollRegion 的配对；像素风的动态跨行表没有现代风标记。
  if path.ends_with("components/common/table_section.rs") && named(tag, "aria-label") {
    return None;
  }
  let file = path.rsplit('/').next()?;
  let modern = path.split('/').any(|p| p == "modern")
    || file == "modern.rs"
    || file.starts_with("modern_")
    || tags[..=i].iter().any(|ancestor| {
      ancestor.end > i
        && (ancestor.name == "ModernPanel" || ancestor.classes().any(|c| c.starts_with("md-")))
    });
  modern.then_some("ui::Table")
}

fn scroll_class(name: &str, board: bool) -> bool {
  if !board {
    return name.ends_with("-scroll")
      || name.ends_with("-wrap")
      || matches!(name, "bn-mix" | "review-score-chips" | "heat");
  }
  // S9 的 *-table-wrap 也用于设计期契约表；只识别落地的矩阵、热图和卡片表。
  matches!(name, "bn-mix" | "review-score-scroll")
    || [
      "-matrix-scroll",
      "-band-scroll",
      "-heat-scroll",
      "-matrix-wrap",
      "-tbl-wrap",
    ]
    .iter()
    .any(|suffix| name.ends_with(suffix))
}

// 不按 *-readout / *-concept / *-tip 一刀切。新前缀必须在同一个壳内复现整组字段，
// 不同单元之间不能拼凑命中，图示、关键词、英文域等单个插槽也不构成外壳。
fn repeated_fields(class: &str, body: &[Tag<'_>], board: bool) -> Option<&'static str> {
  let fields = |base: &str, suffixes: &[&str]| {
    // 顺序也属于结构。NVIS 是「编号、键、标题内英文」，与 MUF 的「编号、英文、文末键」不同。
    let mut children = body
      .iter()
      .filter(|c| c.name.starts_with(char::is_lowercase));
    suffixes.iter().all(|suffix| {
      children.any(|child| {
        child
          .classes()
          .any(|c| c.strip_prefix(base) == Some(*suffix))
      })
    })
  };
  let base = class.strip_suffix("-cell").unwrap_or(class);
  if base.ends_with("-readout") {
    let compact = matches!(body, [number, label, note]
      if number.name == "b" && label.name == "span" && note.name == "i"
        && number.has_class(if board { "s9-mono" } else { "md-mono" })
        && label.attr("class").is_none() && note.attr("class").is_none());
    if fields(base, &["-value", "-label", "-sub"]) || (compact && (!board || base == class)) {
      return Some("ModernReadoutBand / F.readoutCard");
    }
  }
  if let Some(prefix) = class.strip_suffix("-concept")
    && (fields(prefix, &["-c-top", "-c-no", "-c-en", "-c-read"])
      || (fields(class, &["-top", "-no", "-en", "-key"]) && body.iter().any(|c| c.name == "h3")))
  {
    return Some("ModernConceptsPanel / F.conceptCard");
  }
  if class.ends_with("-op") && fields(class, &["-no", "-tag"]) && body.iter().any(|c| c.name == "p")
  {
    return Some("ModernOpsPanel / F.tipRow");
  }
  if (class.ends_with("-check") && fields(class, &["-no", "-tag", "-text"]))
    || (class.ends_with("-tip")
      && (fields(class, &["-no", "-tag", "-text", "-key"])
        || (fields(class, &["-no", "-domain", "-text", "-key"])
          && (!board || body.iter().any(|c| c.name == "i")))))
  {
    return Some("ModernTipFields / F.tipRow");
  }
  if (class.ends_with("-note") || class.ends_with("-tip"))
    && fields(class, &["-no", "-main", "-top", "-tag", "-key"])
  {
    return Some("ModernKeyedTip / F.tipRow");
  }
  if board && class.ends_with("-session") && fields(class, &["-file", "-name"]) {
    return Some("F.sessionBar");
  }
  if board
    && class.ends_with("-err")
    && (fields(class, &["-no", "-main", "-head"]) || fields(class, &["-head", "-no", "-lines"]))
  {
    return Some("F.receiptRow");
  }
  None
}

fn duplicate(path: &str, tags: &[Tag<'_>], i: usize) -> Option<&'static str> {
  let tag = &tags[i];
  let board = path.ends_with(".js");
  let body = &tags[i + 1..tag.end];
  if !board {
    match tag.name.rsplit("::").next()? {
      "Table" => return scroll_component(tag, true),
      "ScrollRegion" => return scroll_component(tag, false),
      // 组件的 class、row_class 等是插槽参数，不能作为原生 DOM 判据。
      name if !name.starts_with(|c: char| c.is_ascii_lowercase()) => return None,
      _ => {}
    }
    // 只报组容器，不把每个子项或独立的按压开关都算成一处重复。
    match tag.attr("role") {
      Some("tablist") => return Some("ui::Tabs / TabsList"),
      Some("radiogroup") => return Some("ui::ChipGroup / RadioGroup"),
      _ => {}
    }
  }
  if tag.name == "table" {
    return raw_table(path, tags, i);
  }
  if board && tag.name == "ham-scroll-region" {
    if fixed(tag) {
      return Some("ham-scroll-region 的溢出检测，不固定 tabindex");
    }
    // F.table 由内层表的常驻名称命名；自管网格也可以由首个子元素提供名称。
    if !path.ends_with("fragments/data-display/table.js")
      && !named(tag, "data-scroll-label")
      && !body.first().is_some_and(|child| named(child, "aria-label"))
      && !body.iter().any(|child| child.name == "caption")
    {
      return Some("ham-scroll-region 的 data-scroll-label 或内容名称");
    }
  }
  if !board
    && !path.ends_with("components/common/error_state.rs")
    && tag.attr("role") == Some("alert")
    && (tag.has_class("md-error")
      || (tag.has_class("border-destructive/40") && tag.has_class("bg-destructive/5")))
  {
    return Some("ErrorState");
  }
  for token in tag.classes() {
    if !board && fixed(tag) && matches!(token, "overflow-x-auto" | "overflow-x-scroll") {
      return Some("ScrollRegion");
    }
    let Some(name) = token.strip_prefix(if board { "s9-" } else { "md-" }) else {
      continue;
    };
    let owner = match name {
      "panel-body" | "panel-foot" if !board => "ModernPanelBody / ModernPanelFoot",
      "section-title" if !board && !matches!(tag.name, "h2" | "h3") => "SectionCard",
      "pfx-feedback" | "phon-feedback" | "rst-feedback" => "ModernJudgeFeedback / F.judgeFeedback",
      "pfx-score" | "phon-score" | "rst-scores" => "ModernJudgeScores / F.drillScore",
      "judge-band" | "judge-live" if !board => "ModernJudgeFeedback",
      "judge-scores" | "bd-score" if !board => "ModernJudgeScores",
      "bn-readpath" | "fl-readpath" | "pol-readpath" | "readpath" => "ModernReadPath / F.readPath",
      "bn-readout" | "fl-readout" | "bn-readout-cell" | "fl-readout-cell" | "readout-band"
      | "an-readout" | "aa-readout" | "bp-readout" | "bd-readout" => {
        "ModernReadoutBand / F.readoutStrip"
      }
      "bn-tag" | "fl-tag" | "pol-tag" | "domain-tag" if !board => "ModernDomainTag",
      "au-concept" | "ms-concept" | "eme-concept" | "knowledge-concept" => {
        "ModernConceptsPanel / F.conceptCard"
      }
      "pol-type" => "ModernConceptCard / F.conceptCard",
      "co-tip" | "zone-tip-row" => "ModernNumberedTips / F.tipRow",
      "au-op" | "ms-op" | "eme-op" | "knowledge-ops" => "ModernOpsPanel / F.tipRow",
      _ if fixed(tag) && scroll_class(name, board) => "ScrollRegion / ham-scroll-region",
      _ if let Some(owner) = repeated_fields(token, body, board) => owner,
      _ => continue,
    };
    return Some(owner);
  }
  None
}

fn violations(path: &str, source: &str) -> Vec<(usize, &'static str)> {
  let tags = markup::tags(source, path.ends_with(".js"));
  tags
    .iter()
    .enumerate()
    .filter_map(|(i, tag)| {
      let owner = duplicate(path, &tags, i)?;
      Some((source[..tag.start].matches('\n').count() + 1, owner))
    })
    .collect()
}

pub(super) fn check(root: &Path, sources: &[(String, String)]) -> bool {
  let label = "现代风共享组件";
  let mut issues = Vec::new();
  for (dir, ext) in ROOTS {
    if !require_dir(root, dir, label) {
      return false;
    }
    // 产品源码已按文件名顺序读入，设计板的 JS 仍须单独遍历。每个根目录独立防空。
    if ext == "rs" {
      let mut files = 0;
      for (rel, source) in sources
        .iter()
        .filter(|(rel, _)| Path::new(rel).starts_with(dir))
      {
        files += 1;
        for (line, owner) in violations(rel, source) {
          issues.push(format!("{rel}:{line} 请使用 {owner}"));
        }
      }
      if !scanned_ok(files, label) {
        return false;
      }
      continue;
    }
    let base = root.join(dir);
    let mut files = 0;
    for entry in WalkDir::new(&base).sort_by_file_name() {
      let Ok(entry) = entry else {
        println!("✗ {label}：无法遍历 {dir}");
        return false;
      };
      let path = entry.path();
      if !entry.file_type().is_file() || path.extension().is_none_or(|e| e != ext) {
        continue;
      }
      let rel = path
        .strip_prefix(root)
        .unwrap_or(path)
        .to_string_lossy()
        .replace('\\', "/");
      let Ok(source) = std::fs::read_to_string(path) else {
        println!("✗ {label}：无法读取 {rel}");
        return false;
      };
      files += 1;
      for (line, owner) in violations(&rel, &source) {
        issues.push(format!("{rel}:{line} 请使用 {owner}"));
      }
    }
    if !scanned_ok(files, label) {
      return false;
    }
  }
  if issues.is_empty() {
    println!("✓ {label}：产品与 S9 的共享外壳、表格命名与滚动区停靠符合约定");
    return true;
  }
  println!(
    "✗ {label}：发现 {} 处重复外壳或滚动区契约问题",
    issues.len()
  );
  for issue in issues.iter().take(MAX_REPORT) {
    println!("    {issue}");
  }
  false
}

#[cfg(test)]
mod tests {
  use super::violations;

  #[test]
  fn rejects_reintroduced_templates_including_multiline_tags() {
    assert_eq!(
      violations(
        "eme/modern/page.rs",
        "// 表格\n<table\n class=\"md-example\">"
      ),
      vec![(2, "ui::Table")]
    );
    for (path, snippet) in [
      ("eme/modern/head.rs", "<table\n class=\"md-eme-tbl\">"),
      ("log/modern/entry.rs", "<div class=\"md-section-title\">"),
      ("x/modern/page.rs", "<div class=\"md-panel-body\">"),
      (
        "x/modern/page.rs",
        "<div\n tabindex=\"0\"\n class=\"md-x-matrix-scroll\">",
      ),
      ("x/modern/page.rs", "<div class=\"md-fl-readout-cell\">"),
      ("x/modern/page.rs", "<span class=\"md-bn-tag md-mono\">"),
      ("pg_balun.js", "<div class='s9-bn-readpath'>"),
      ("pg_coordination.js", "<table role=\"table\">"),
      ("eme.js", "<article class=\"s9-eme-concept\">"),
      ("pg_aurora.js", "<li class=\"s9-au-op\">"),
    ] {
      assert_eq!(violations(path, snippet).len(), 1, "{path}: {snippet}");
    }
  }

  #[test]
  fn rejects_handwritten_groups_but_keeps_component_slots_and_independent_toggles() {
    let path = "pages/trainer.rs";
    let tabs = "<div\n role=\"tablist\"><button role=\"tab\" /></div>";
    let modes = "<div role=\"radiogroup\"><button role=\"radio\" /></div>";
    assert_eq!(violations(path, tabs), vec![(1, "ui::Tabs / TabsList")]);
    assert_eq!(
      violations(path, modes),
      vec![(1, "ui::ChipGroup / RadioGroup")]
    );
    let shared = r#"<TabsList><TabsTrigger class="md-morse-channel" /></TabsList>
      <ChipGroup><Chip value="cw" /></ChipGroup>
      <button aria-pressed=active></button>"#;
    assert!(violations(path, shared).is_empty());
    assert!(violations("pages/trainer.js", tabs).is_empty());
  }

  #[test]
  fn rejects_old_quiz_shells_but_keeps_the_bands_feedback_variant() {
    for (path, skin) in [("pages/x.rs", "md"), ("pages/x.js", "s9")] {
      for class in ["pfx-feedback", "phon-score", "rst-feedback", "rst-scores"] {
        let view = format!("<div class=\"{skin}-{class}\"></div>");
        assert_eq!(violations(path, &view).len(), 1, "{view}");
      }
      let view = format!("<p class=\"{skin}-bd-feedback\"></p>");
      assert!(violations(path, &view).is_empty());
    }
    assert_eq!(
      violations("pages/x.rs", "<div class=\"md-bd-score\">").len(),
      1
    );
    assert!(violations("pages/x.js", "<div class=\"s9-bd-score\">").is_empty());
  }

  #[test]
  fn allows_component_calls_non_scroll_regions_and_distinct_design_notes() {
    let view = r#"// <table class="md-demo">
      <Table aria_label=title reflow=TableReflow::Pairs />
      <ModernOpsPanel row_class="md-ms-op" />
      <ScrollRegion class="md-example-scroll" aria_label=title />
      <h3 class="md-section-title">"样张标题"</h3>
      <div role="list" tabindex="0" class="md-example-chips">
      <div class="md-bn-readout-note">
    "#;
    assert!(violations("log/modern/entry.rs", view).is_empty());
    assert!(
      violations(
        "pg_balun.js",
        r#"<div class="s9-bn-table-wrap" tabindex="0">"#
      )
      .is_empty()
    );
  }

  #[test]
  fn checks_mixed_pages_components_and_new_file_names() {
    for path in [
      "pages/cards/cards_page.rs",
      "pages/progress/modern_page.rs",
      "components/related_topics.rs",
      "components/topic_quiz/topic_quiz_view.rs",
    ] {
      let view = r#"view! {
        <SectionCard title=title><ModernPanelBody /></SectionCard>
        <ModernPanelFoot />
      }"#;
      assert!(violations(path, view).is_empty());
      for class in ["md-section-title", "md-panel-body", "md-panel-foot"] {
        let raw = format!("<div\n class=\"extra {class}\"></div>");
        let broken = view.replace("<ModernPanelFoot />", &raw);
        let issues = violations(path, &broken);
        assert_eq!(issues.len(), 1, "{path}: {class}");
        assert_eq!(issues[0].0, 3);
      }
    }
  }

  #[test]
  fn keeps_source_lines_and_ignores_comments_strings_and_unrelated_props() {
    let snippet = r##"/* 多行
      <div class="md-section-title"> /* <Table> */
    */ let example = r#"<table class="md-tbl">"#;
    let other = "<ScrollRegion>"; // <Table>
    view! {
      <DxccApplyBody class="md-panel-body pt-0" />
      <div data-class="md-panel-foot"></div>
      <a href="https://example.org">"链接"</a><div
        data-x=Signal::derive(move || a > b)
        class="md-section-title">
      </div>
    }"##;
    assert_eq!(
      violations("pages/mixed.rs", snippet),
      vec![(8, "SectionCard")]
    );
  }

  #[test]
  fn names_belong_to_the_opening_tag_not_children_or_neighbours() {
    for component in [
      "Table",
      "ui::Table",
      "ScrollRegion",
      "crate::ui::ScrollRegion",
    ] {
      let snippet = format!(
        r#"view! {{
        <{component}
          class=Signal::derive(move || if n > 0 {{ "a" }} else {{ "b" }})
          aria_label=TextValue::i18n("test.title")
        >
          <Button aria_label=title />
        </{component}>
        <Table aria_label=title />
      }}"#
      );
      assert!(violations("pages/x.rs", &snippet).is_empty());
      for bad in [
        "",
        "aria_label=\" \"",
        "aria_label=r#\"\"#",
        "aria_label=TextValue::default()",
        "attr:aria-label=title",
        "other_aria_label=title",
        "/* aria_label=title */",
        "// aria_label=title",
      ] {
        let broken = snippet.replace("aria_label=TextValue::i18n(\"test.title\")", bad);
        let issues = violations("pages/x.rs", &broken);
        assert_eq!(issues.len(), 1, "{component}: {bad}");
        assert_eq!(issues[0].0, 2);
      }
    }
  }

  #[test]
  fn nested_view_attributes_neither_hide_nor_name_the_outer_element() {
    let view = r#"<Table class=Signal::derive(move || {
      let action = view! { <Button aria_label=label /> };
      match mode { Mode::Wide => "a", _ => "b" }
    })>
      <div class="md-panel-body"></div>
    </Table>"#;
    assert_eq!(
      violations("pages/x.rs", view),
      vec![
        (1, "Table 的非空 aria_label"),
        (5, "ModernPanelBody / ModernPanelFoot")
      ]
    );
  }

  #[test]
  fn scopes_raw_tables_to_modern_dom_and_migrated_boards() {
    for path in ["pages/x/modern.rs", "pages/x/modern_page.rs"] {
      assert_eq!(violations(path, "<table>"), vec![(1, "ui::Table")]);
    }
    let mixed = r#"<section class="md-panel">
      <table></table>
    </section><table class="text-sm"></table>"#;
    assert_eq!(violations("pages/x.rs", mixed), vec![(2, "ui::Table")]);
    for (path, view) in [
      (
        "pages/bands/pixel.rs",
        "<table><td rowspan=rows></td></table>",
      ),
      ("pages/modern_digital_modes/pixel.rs", "<table>"),
      (
        "components/exam/category_compare.rs",
        "<table class=\"text-xs\">",
      ),
      (
        "pages/pg_qsl_labels.js",
        "<table class='s9-qll-label-table'>",
      ),
      ("fragments/data-display/table.js", "<table class='${cls}'>"),
    ] {
      assert!(violations(path, view).is_empty(), "{path}");
    }
  }

  #[test]
  fn only_the_complete_alert_box_is_an_error_state() {
    let view = r#"<div
      class="bg-destructive/5 px-4 text-hp-text border-destructive/40"
      role="alert">{e}</div>"#;
    let path = "pages/new_decoder/page.rs";
    assert_eq!(violations(path, view), vec![(1, "ErrorState")]);
    assert!(violations(path, &view.replace("alert", "status")).is_empty());
    assert!(violations(path, &view.replace("bg-destructive/5", "")).is_empty());
    assert!(violations("components/common/error_state.rs", view).is_empty());
  }

  #[test]
  fn rejects_fixed_stops_even_on_height_limited_tables_but_keeps_focusable_cells() {
    for view in [
      r#"<Table aria_label=title tabindex="0" />"#,
      r#"<Table aria_label=title wrapper_class="max-h-[28rem]" tabindex="0" />"#,
      r#"<ScrollRegion aria_label=title tabindex=Some("0") />"#,
      r#"<div tabindex="0" class="md-review-score-chips" role="list">"#,
      r#"<div class="overflow-x-auto" tabindex="0">"#,
      r#"<div class="md-heat" tabIndex="0">"#,
    ] {
      assert_eq!(violations("components/grid.rs", view).len(), 1, "{view}");
    }
    let allowed = r#"<Table aria_label=title wrapper_class="max-h-[28rem]">
      <div class="md-heat-cell" role="img" tabindex="0"></div>
    </Table>"#;
    assert!(violations("pages/nec/direction_table.rs", allowed).is_empty());
  }

  #[test]
  fn recognises_migrated_readouts_and_new_prefixes_without_banning_the_suffix() {
    for prefix in ["bn", "fl", "an", "aa", "bd", "bp"] {
      for (path, skin) in [("components/a.rs", "md"), ("pages/a.js", "s9")] {
        let view = format!("<div class=\"{skin}-{prefix}-readout\">");
        assert_eq!(violations(path, &view).len(), 1, "{view}");
      }
    }
    let view = r#"<div class="md-new-readout">
      <div class="md-new-readout-value"><b>{n}</b><span>{unit}</span></div>
      <div class="md-new-readout-label">{label}</div>
      <div class="md-new-readout-sub">{note}</div>
    </div>"#;
    assert_eq!(violations("pages/x.rs", view).len(), 1);
    let split = view.replace(
      "<div class=\"md-new-readout-sub",
      "</div><div class=\"md-new-readout-sub",
    );
    assert!(violations("pages/x.rs", &split).is_empty());
    assert!(violations("pages/x.rs", &view.replace("-sub", "-meta")).is_empty());
  }

  #[test]
  fn distinguishes_the_position_of_the_concept_key_from_specialised_cards() {
    let view = r#"<article class="s9-new-concept">
      <div class="s9-new-concept-top">
        <span class="s9-new-concept-no"></span><span class="s9-new-concept-en"></span>
      </div>
      <h3></h3><p></p><div class="s9-new-concept-key"></div>
    </article>"#;
    assert_eq!(violations("pages/x.js", view).len(), 1);
    let different = view
      .replace("-en", "-code")
      .replace("-key", "-en")
      .replace("-code", "-key");
    assert!(violations("pages/x.js", &different).is_empty());
  }

  #[test]
  fn detects_board_tip_variants_without_matching_the_zone_tooltip() {
    let path = "pages/new.js";
    for class in ["pol-type", "co-tip", "zone-tip-row"] {
      let raw = format!(r#"<div class="s9-{class}"></div>"#);
      assert_eq!(violations(path, &raw).len(), 1, "{class}");
    }
    let keyed = r#"<li class="s9-wp-note">
      <span class="s9-wp-note-no"></span><div class="s9-wp-note-main">
        <div class="s9-wp-note-top"><span class="s9-wp-note-tag"></span></div>
      </div><span class="s9-wp-note-key"></span>
    </li>"#;
    assert_eq!(violations(path, keyed).len(), 1);
    assert!(violations(path, &keyed.replace("-key", "-footer")).is_empty());
    assert!(violations(path, r#"<div class="s9-zone-tip" hidden></div>"#).is_empty());
  }

  #[test]
  fn checks_fragment_templates_but_not_factory_arguments_or_design_comments() {
    let path = "fragments/data-display/new.js";
    let template = r#"// <div class="s9-an-readout">
      F.readoutCard('an', value, unit, label, sub, null, { className: 's9-an-readout' });
      /* <div class="s9-bn-readpath"> */
      const html = `<!-- <li class="s9-au-op"> -->
        <article class="s9-new-tip">
          <span class="s9-new-tip-no"></span><span class="s9-new-tip-tag"></span>
          <p class="s9-new-tip-text"></p><span class="s9-new-tip-key"></span>
        </article>`;"#;
    assert_eq!(
      violations(path, template),
      vec![(5, "ModernTipFields / F.tipRow")]
    );
    let domain = template.replace("-tag", "-domain");
    assert!(violations(path, &domain).is_empty());
    let bilingual = domain.replace("-domain\"></span>", "-domain\"><i>HF</i></span>");
    assert_eq!(violations(path, &bilingual).len(), 1);
    let named = "<ham-scroll-region><table aria-label='表'></table></ham-scroll-region>";
    assert!(violations(path, named).is_empty());
    assert_eq!(
      violations(path, &named.replace(" aria-label='表'", "")).len(),
      1
    );
  }

  #[test]
  fn checks_multi_field_s9_fragments_without_banning_individual_slots() {
    let session = r#"<div class="s9-${p}-session">
      <div class="s9-${p}-session-file"><span class="s9-${p}-session-name"></span></div>
    </div>"#;
    let receipt = r#"<div class="s9-x-err">
      <span class="s9-x-err-no"></span>
      <div class="s9-x-err-main"><div class="s9-x-err-head"></div></div>
    </div>"#;
    let path = "fragments/upload/new.js";
    assert_eq!(violations(path, session), vec![(1, "F.sessionBar")]);
    assert_eq!(violations(path, receipt), vec![(1, "F.receiptRow")]);
    assert!(violations(path, &session.replace("-file", "-size")).is_empty());
    assert!(violations(path, &receipt.replace("-no", "-code")).is_empty());
  }
}
