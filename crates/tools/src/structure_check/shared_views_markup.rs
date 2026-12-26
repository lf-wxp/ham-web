//! 共享视图守卫只取标签、静态属性和子树边界。保留源串字节偏移，诊断不受注释行数影响。

use std::sync::LazyLock;

use regex::Regex;

// Rust 字符串里的示例不是视图；S9 的 DOM 反而就在 JS 字符串和模板里。
static RUST: LazyLock<Regex> = LazyLock::new(|| {
  Regex::new(r#"//|/\*|<!--|\br#*"|"|'(?:\\.|[^'\\\n])'|</?[a-zA-Z][a-zA-Z0-9_:-]*"#)
    .expect("视图标记正则")
});
static BOARD: LazyLock<Regex> =
  LazyLock::new(|| Regex::new(r"://|//|/\*|<!--|</?[a-z][a-z0-9-]*").expect("设计板标记正则"));
static PART: LazyLock<Regex> = LazyLock::new(|| {
  Regex::new(r#"//|/\*|\br#*"|"|'|=>|->|>=|[()\[\]{}>]|[a-zA-Z_][a-zA-Z0-9_:-]*\s*=\s*"#)
    .expect("标签属性正则")
});

pub(super) struct Tag<'a> {
  pub name: &'a str,
  pub start: usize,
  /// 子树之后的第一个标签。未配对的标签不能借用后面兄弟节点的属性。
  pub end: usize,
  attrs: Vec<(&'a str, &'a str)>,
}

impl<'a> Tag<'a> {
  pub fn attr(&self, name: &str) -> Option<&'a str> {
    self
      .attrs
      .iter()
      .find_map(|&(key, value)| (key == name).then_some(value))
  }

  pub fn classes(&self) -> impl Iterator<Item = &'a str> {
    self.attr("class").unwrap_or_default().split_whitespace()
  }

  pub fn has_class(&self, class: &str) -> bool {
    self.classes().any(|c| c == class)
  }
}

fn skip(source: &str, token: regex::Match<'_>) -> usize {
  let rest = &source[token.end()..];
  let len = match token.as_str() {
    "//" => rest.find('\n'),
    "<!--" => rest.find("-->").map(|n| n + 3),
    "/*" => {
      let mut depth = 1;
      let mut i = 0;
      while i + 1 < rest.len() {
        match &rest.as_bytes()[i..i + 2] {
          b"/*" => depth += 1,
          b"*/" => depth -= 1,
          _ => {
            i += 1;
            continue;
          }
        }
        i += 2;
        if depth == 0 {
          break;
        }
      }
      (depth == 0).then_some(i)
    }
    "\"" | "'" => {
      let quote = token.as_str().as_bytes()[0];
      let mut escaped = false;
      rest
        .bytes()
        .position(|b| {
          let close = !escaped && b == quote;
          escaped = !escaped && b == b'\\';
          close
        })
        .map(|n| n + 1)
    }
    raw if raw.starts_with('r') && raw.ends_with('"') => {
      let end = format!("\"{}", &raw[1..raw.len() - 1]);
      rest.find(&end).map(|n| n + end.len())
    }
    _ => Some(0),
  };
  token.end() + len.unwrap_or(rest.len())
}

// `[^>]*` 会在 Signal::derive(move || a > b)、match 箭头或引号里的 > 处截断；
// 属性闭包里嵌套的 view! 也不能给外层的 Table 补上一个 aria_label。
fn attributes<'a>(source: &'a str, mut pos: usize, tag: &mut Tag<'a>) -> Option<bool> {
  let mut depth = 0usize;
  while let Some(part) = PART.find_at(source, pos) {
    pos = part.end();
    match part.as_str() {
      ">" if depth == 0 => return Some(source[..part.start()].trim_end().ends_with('/')),
      "(" | "[" | "{" => depth += 1,
      ")" | "]" | "}" => depth = depth.saturating_sub(1),
      "//" | "/*" | "'" => pos = skip(source, part),
      raw if raw.ends_with('"') => pos = skip(source, part),
      key if depth == 0 && key.trim_end().ends_with('=') => {
        let key = key.trim_end().trim_end_matches('=').trim_end();
        let key = if key.eq_ignore_ascii_case("tabindex") {
          "tabindex"
        } else {
          key
        };
        let rest = &source[pos..];
        let value = if let Some(quote) = PART.find_at(source, pos)
          && quote.start() == pos
          && (quote.as_str().ends_with('"') || quote.as_str() == "'")
        {
          pos = skip(source, quote);
          // 原始串的收尾没有开头的 r，普通引号则前后等长。
          let closing = quote.len() - usize::from(quote.as_str().starts_with('r'));
          source.get(quote.end()..pos.checked_sub(closing)?)?
        } else {
          // 动态名称允许传入信号；不推断表达式中的类名或运行时的翻译结果。
          let expr = rest
            .split([' ', '\t', '\n', '\r', '>', '/'])
            .next()
            .unwrap_or_default();
          match expr {
            "Default::default()" | "TextValue::default()" | "String::new()" | "None" => "",
            _ => expr,
          }
        };
        tag.attrs.push((key, value));
      }
      _ => {}
    }
  }
  None
}

pub(super) fn tags(source: &str, board: bool) -> Vec<Tag<'_>> {
  let pattern = if board { &BOARD } else { &RUST };
  let mut tags: Vec<Tag<'_>> = Vec::new();
  let mut open: Vec<usize> = Vec::new();
  let mut pos = 0;
  while let Some(token) = pattern.find_at(source, pos) {
    let text = token.as_str();
    if !text.starts_with('<') || text == "<!--" {
      pos = skip(source, token);
      continue;
    }
    pos = token.end();
    if let Some(close) = text.strip_prefix("</") {
      if let Some(i) = open.iter().rposition(|&i| tags[i].name == close) {
        tags[open[i]].end = tags.len();
        open.truncate(i);
      }
      continue;
    }
    // Rust 泛型参数（如 Vec<Table>）不是组件实例。
    if !board && source[..token.start()].ends_with(|c: char| c.is_alphanumeric() || c == ':') {
      continue;
    }
    let mut tag = Tag {
      name: &text[1..],
      start: token.start(),
      end: tags.len() + 1,
      attrs: Vec::new(),
    };
    // 不跳过属性区：闭包里可能还有真正的嵌套 view!。
    if let Some(single) = attributes(source, pos, &mut tag) {
      if !single {
        open.push(tags.len());
      }
      tags.push(tag);
    }
  }
  tags
}
