//! 界面与结构的逐行守卫。一个文件只打开一次，按原规则顺序汇总，命中证据仍按文件名排序。

use std::collections::BTreeSet;
use std::path::Path;

use anyhow::{Result, ensure};
use walkdir::WalkDir;

pub const MAX_REPORT: usize = 10;

pub struct Rule {
  pub name: &'static str,
  pub roots: &'static [&'static str],
  pub skip: &'static [&'static str],
  pub hits: fn(&str) -> bool,
  pub advice: &'static str,
}

/// 沿用两套守卫的保守判定：块注释续行整行跳过，`//` 后的内容（包括 URL）不参与检查。
pub fn code_part(line: &str) -> &str {
  let trimmed = line.trim_start();
  if trimmed.starts_with("/*") || trimmed.starts_with('*') {
    return "";
  }
  line.split_once("//").map_or(line, |(code, _)| code)
}

#[derive(Default)]
struct Report {
  files: usize,
  total: usize,
  examples: Vec<String>,
}

impl Rule {
  fn applies(&self, rel: &str) -> bool {
    self.roots.iter().any(|dir| Path::new(rel).starts_with(dir))
      && !self.skip.iter().any(|part| rel.contains(part))
  }
}

/// 文件级规则复用逐行扫描已经读过的 App 源码；其它 crate 按批次释放。
pub struct Scan<'a> {
  pub sources: Vec<(String, String)>,
  rules: &'a [Rule],
  reports: Vec<Report>,
}

pub fn scan<'a>(root: &Path, rules: &'a [Rule]) -> Result<Scan<'a>> {
  let roots: BTreeSet<_> = rules
    .iter()
    .flat_map(|rule| rule.roots.iter().copied())
    .collect();
  let mut reports: Vec<_> = rules.iter().map(|_| Report::default()).collect();
  let mut sources = Vec::new();
  for &dir in &roots {
    ensure!(root.join(dir).is_dir(), "逐行守卫扫描根不存在：{dir}");
    // 例如 crates 已覆盖 crates/app/src，但后者的存在性和每条规则的适用范围仍需单独检查。
    if roots
      .iter()
      .any(|&other| dir != other && Path::new(dir).starts_with(other))
    {
      continue;
    }
    let mut paths = Vec::new();
    for entry in WalkDir::new(root.join(dir)).sort_by_file_name() {
      let entry = entry?;
      let path = entry.path();
      if !entry.file_type().is_file() || path.extension().is_none_or(|e| e != "rs") {
        continue;
      }
      let rel = path
        .strip_prefix(root)?
        .to_string_lossy()
        .replace('\\', "/");
      if rel.starts_with("crates/app/src/") || rules.iter().any(|rule| rule.applies(&rel)) {
        paths.push(entry.into_path());
      }
    }
    for batch in paths.chunks(512) {
      let texts = crate::fsutil::read_sources(batch)?;
      for (path, text) in batch.iter().zip(texts) {
        let rel = path
          .strip_prefix(root)?
          .to_string_lossy()
          .replace('\\', "/");
        let mut active: Vec<_> = rules
          .iter()
          .zip(&mut reports)
          .filter(|(rule, _)| rule.applies(&rel))
          .collect();
        for (_, report) in &mut active {
          report.files += 1;
        }
        for (i, line) in text.lines().enumerate() {
          let code = code_part(line);
          if code.is_empty() {
            continue;
          }
          for (rule, report) in &mut active {
            if (rule.hits)(code) {
              report.total += 1;
              if report.examples.len() < MAX_REPORT {
                report
                  .examples
                  .push(format!("    {rel}:{}  {}", i + 1, code.trim()));
              }
            }
          }
        }
        if rel.starts_with("crates/app/src/") {
          sources.push((rel, text));
        }
      }
    }
  }
  Ok(Scan {
    sources,
    rules,
    reports,
  })
}

pub fn check(scan: &Scan<'_>) -> Result<Vec<String>> {
  let mut failed = Vec::new();
  for (rule, report) in scan.rules.iter().zip(&scan.reports) {
    ensure!(report.files > 0, "{}：未扫描到 Rust 文件", rule.name);
    if report.total == 0 {
      println!("✓ {}", rule.name);
      continue;
    }
    println!("✗ {}：{} 处", rule.name, report.total);
    for line in &report.examples {
      println!("{line}");
    }
    if report.total > report.examples.len() {
      println!(
        "    …（另有 {} 处，先修上面这些）",
        report.total - report.examples.len()
      );
    }
    println!("    → {}", rule.advice);
    failed.push(rule.name.to_owned());
  }
  Ok(failed)
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn nested_roots_do_not_double_count_or_leak_exceptions() -> Result<()> {
    let root = crate::fsutil::TestDir::new()?;
    let pages = root.join("src/pages");
    std::fs::create_dir_all(&pages)?;
    std::fs::write(pages.join("a.rs"), "// hit\nhit\n")?;
    std::fs::write(root.join("src/other.rs"), "hit\n")?;
    let rule = |roots, skip| Rule {
      name: "测试",
      roots,
      skip,
      hits: |s| s.contains("hit"),
      advice: "测试",
    };
    let rules = [
      rule(&["src"], &[]),
      rule(&["src/pages"], &[]),
      rule(&["src"], &["pages/"]),
    ];
    let reports = scan(&root, &rules)?.reports;
    assert_eq!(
      reports.iter().map(|r| r.total).collect::<Vec<_>>(),
      [2, 1, 1]
    );
    assert_eq!(reports[1].examples, ["    src/pages/a.rs:2  hit"]);
    assert!(scan(&root, &[rule(&["src", "src/missing"], &[])]).is_err());
    assert!(check(&scan(&root, &[rule(&["src"], &[".rs"])])?).is_err());
    Ok(())
  }
}
