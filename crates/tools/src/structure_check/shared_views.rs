//! 已收口的现代风视图：拦截重新手写的外壳，不限制业务数据、内部文案和真正不同的版式。

use std::path::Path;
use std::sync::LazyLock;

use regex::Regex;
use walkdir::WalkDir;

use super::{MAX_REPORT, code_part, require_dir, scanned_ok};

const PRODUCT: &str = "crates/app/src/pages";
const BOARD: &str = "docs/design/modern/s9/src/pages";

// 只看 HTML 起始标签，不把组件参数、选择器字符串或 JS 工厂调用当成第二份 DOM。
static RAW_TAG: LazyLock<Regex> = LazyLock::new(|| {
  Regex::new(r"<(table|article|section|div|ol|li|p|span)\b[^>]*>").expect("起始标签正则")
});
static CLASS: LazyLock<Regex> =
  LazyLock::new(|| Regex::new(r#"\bclass\s*=\s*["']([^"']+)["']"#).expect("静态类名正则"));
static FIXED_STOP: LazyLock<Regex> =
  LazyLock::new(|| Regex::new(r#"(?i)\btabindex\s*=\s*["']0["']"#).expect("固定停靠点正则"));

fn duplicate(path: &str, tag: &str, element: &str) -> Option<&'static str> {
  let board = path.ends_with(".js");
  if element == "table" {
    // S9 还有尚未落地的专项画布与跨行表，只封住已完成迁移的卡片表。
    return match path {
      "eme.js" | "pg_coordination.js" | "pg_balun.js" => Some("F.table"),
      _ if !board => Some("ui::Table"),
      _ => None,
    };
  }
  let classes = CLASS.captures(tag)?;
  for token in classes[1].split_whitespace() {
    let Some(name) = token.strip_prefix(if board { "s9-" } else { "md-" }) else {
      continue;
    };
    let owner = match name {
      "panel-body" | "panel-foot" if !board => "ModernPanelBody / ModernPanelFoot",
      "section-title" if path.starts_with("log/modern/") => "SectionCard",
      "bn-readpath" | "fl-readpath" | "pol-readpath" | "readpath" => "ModernReadPath / F.readPath",
      "bn-readout" | "fl-readout" | "bn-readout-cell" | "fl-readout-cell" | "readout-band" => {
        "ModernReadoutBand / F.readoutStrip"
      }
      "bn-tag" | "fl-tag" | "pol-tag" | "domain-tag" if !board => "ModernDomainTag",
      "au-concept" | "ms-concept" | "eme-concept" | "knowledge-concept" => {
        "ModernConceptsPanel / F.conceptCard"
      }
      "au-op" | "ms-op" | "eme-op" | "knowledge-ops" => "ModernOpsPanel / F.tipRow",
      _ if (name.ends_with("-scroll") || name.ends_with("-wrap") || name == "bn-mix")
        && FIXED_STOP.is_match(tag)
        && (!board
          || matches!(
            name,
            "ec-matrix-scroll"
              | "lc-band-scroll"
              | "muf-heat-scroll"
              | "bn-mix"
              | "co-matrix-wrap"
              | "eme-tbl-wrap"
          )) =>
      {
        "ScrollRegion / ham-scroll-region"
      }
      _ => continue,
    };
    return Some(owner);
  }
  None
}

fn violations(path: &str, source: &str) -> Vec<(usize, &'static str)> {
  let code = source.lines().map(code_part).collect::<Vec<_>>().join("\n");
  RAW_TAG
    .captures_iter(&code)
    .filter_map(|m| {
      let tag = m.get(0)?;
      let owner = duplicate(path, tag.as_str(), &m[1])?;
      Some((code[..tag.start()].matches('\n').count() + 1, owner))
    })
    .collect()
}

pub(super) fn check(root: &Path) -> bool {
  let label = "现代风共享组件";
  let mut issues = Vec::new();
  for (dir, ext) in [(PRODUCT, "rs"), (BOARD, "js")] {
    if !require_dir(root, dir, label) {
      return false;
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
        .strip_prefix(&base)
        .unwrap_or(path)
        .to_string_lossy()
        .replace('\\', "/");
      if ext == "rs" && !rel.contains("/modern/") && !rel.ends_with("/modern.rs") {
        continue;
      }
      let Ok(source) = std::fs::read_to_string(path) else {
        println!("✗ {label}：无法读取 {dir}/{rel}");
        return false;
      };
      files += 1;
      for (line, owner) in violations(&rel, &source) {
        issues.push(format!("{dir}/{rel}:{line} 请复用 {owner}"));
      }
    }
    if !scanned_ok(files, label) {
      return false;
    }
  }
  if issues.is_empty() {
    println!("✓ {label}：产品与 S9 已收口的表格、滚动区、仪器部件和面板没有重复外壳");
    return true;
  }
  println!("✗ {label}：发现 {} 处手写外壳", issues.len());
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
  fn allows_component_calls_non_scroll_regions_and_distinct_design_notes() {
    let view = r#"// <table class="md-demo">
      <Table reflow=TableReflow::Pairs />
      <ModernOpsPanel row_class="md-ms-op" />
      <ScrollRegion class="md-example-scroll" />
      <div role="list" tabindex="0" class="md-review-score-chips">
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
}
