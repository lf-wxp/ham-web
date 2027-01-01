//! 与 JavaScript 语义保持一致的文本工具函数。

/// 判断字符是否属于 JavaScript 正则 `\s` 所匹配的空白字符集合。
///
/// 与 [`char::is_whitespace`] 的差异：JS 额外包含 `U+FEFF`，但不包含 `U+0085`。
/// 为了与历史数据（由 JS 生成的内容指纹）逐字节一致，这里严格复刻 JS 行为。
#[must_use]
pub const fn is_js_whitespace(c: char) -> bool {
  matches!(
    c,
    '\t' | '\n' | '\u{000B}' | '\u{000C}' | '\r' | ' ' | '\u{00A0}' | '\u{1680}' | '\u{2000}'
      ..='\u{200A}' | '\u{2028}' | '\u{2029}' | '\u{202F}' | '\u{205F}' | '\u{3000}' | '\u{FEFF}'
  )
}

/// 等价于 JS 的 `s.replace(/\s+/g, " ").trim()`。
#[must_use]
pub fn collapse_whitespace(s: &str) -> String {
  let mut out = String::with_capacity(s.len());
  let mut pending_space = false;
  for c in s.chars() {
    if is_js_whitespace(c) {
      pending_space = !out.is_empty();
    } else {
      if pending_space {
        out.push(' ');
        pending_space = false;
      }
      out.push(c);
    }
  }
  out
}

/// 等价于 JS 的 `s.trim()`。
#[must_use]
pub fn js_trim(s: &str) -> &str {
  s.trim_matches(is_js_whitespace)
}

/// 取一段文字的第一个空白分隔词（`80m RTTY。` → `80m`、`3.580 MHz` → `3.580`）；取不到时返回空串。
#[must_use]
pub fn first_token(s: &str) -> &str {
  s.split_whitespace().next().unwrap_or("")
}

/// 将计数 / 序号显示为至少两位的补零形式（`1` → `01`，超过两位不截断）。
#[must_use]
pub fn format_two_digits(n: usize) -> String {
  format!("{n:02}")
}

/// 将从零开始的列表索引显示为从 01 起的序号，超过两位不截断。
#[must_use]
pub fn format_ordinal(index: usize) -> String {
  format_two_digits(index + 1)
}

/// 把毫秒格式化为 `mm:ss`，超过 1 小时则为 `hh:mm:ss`。
#[must_use]
pub fn format_ms(ms: i64) -> String {
  let total_sec = (ms.max(0)) / 1000;
  let h = total_sec / 3600;
  let m = (total_sec % 3600) / 60;
  let s = total_sec % 60;
  if h > 0 {
    format!("{h:02}:{m:02}:{s:02}")
  } else {
    format!("{m:02}:{s:02}")
  }
}

/// 把「多少个 UTF-16 单元」排版成 `N` / `N.N K` / `N.N M`。
///
/// 与 [`format_ms`] 一样是纯排版，因此放在 core：备份页拿它显示各类数据的占用，
/// 「按 1024 进位、只保留一位小数」这类约定只有一处实现才测得出来。
#[must_use]
pub fn format_units(units: usize) -> String {
  const K: usize = 1024;
  let k = units as f64 / K as f64;
  // 进位以**格式化后的值**为准：`1048575` 按档位判据仍小于 1 M，但 `{:.1}` 会把它舍入成
  // `1024.0 K` —— 既没换档、看着又像溢出（测试里点名要避免的那条）。判档位前先做同样的舍入。
  if units >= K * K || k.round() >= K as f64 {
    format!("{:.1} M", units as f64 / (K * K) as f64)
  } else if units >= K {
    format!("{k:.1} K")
  } else {
    units.to_string()
  }
}

/// 字符是否属于要判定的 CJK 区段。
#[must_use]
pub const fn is_cjk(c: char) -> bool {
  matches!(
    c,
    '\u{3000}'..='\u{303F}'   // CJK 标点（、。「」…）
      | '\u{3400}'..='\u{4DBF}' // 扩展 A
      | '\u{4E00}'..='\u{9FFF}' // 基本区
      | '\u{F900}'..='\u{FAFF}' // 兼容汉字
      | '\u{FF00}'..='\u{FFEF}' // 全角形式（（），：；？！）
  )
}

/// 字符是否是汉字（不含 CJK 标点与全角符号）。
///
/// 与 [`is_cjk`] 的分工：那个判「是不是中文文本」（标点也算，用来区分语义 key 与中文原文），
/// 这个判「有没有需要翻译的汉字」—— 只有 `（）`、`、`、`　` 这类标点的字面量是排版胶水，
/// 按语言各写各的标点即可，不必（也不该）进词典。
#[must_use]
pub const fn is_han(c: char) -> bool {
  matches!(
    c,
    '\u{3400}'..='\u{4DBF}'   // 扩展 A
      | '\u{4E00}'..='\u{9FFF}' // 基本区
      | '\u{F900}'..='\u{FAFF}' // 兼容汉字
  )
}

/// 字符串里是否含 CJK 字符 —— 用来区分「语义 key」与「直接写中文原文」。
///
/// 只认基本区（`U+4E00–U+9FFF`）会漏掉三类入参：CJK 标点 / 全角符号、扩展 A 区汉字、
/// 兼容区汉字 —— 它们会被当成语义 key 原样返回，界面上直接漏出中文。
///
/// 前端（`catalog` 的中文反向索引）、构建工具（文案扫描）与知识库译文抽取三处
/// 共用这一份实现，避免各自的区段口径漂移。
#[must_use]
pub fn has_cjk(s: &str) -> bool {
  s.chars().any(is_cjk)
}

/// 字符串里是否含汉字（见 [`is_han`]）。
///
/// 构建工具用它对「这条文案要不要有译文」下判断：纯标点 / 全角符号的拼接模板不算文案。
#[must_use]
pub fn has_han(s: &str) -> bool {
  s.chars().any(is_han)
}

/// 逐字符转大写（每个字符只取单字符大写结果），保证字符数量不变，便于做位置对齐的高亮。
#[must_use]
pub fn upper_chars(s: &str) -> Vec<char> {
  s.chars()
    .map(|c| {
      let mut up = c.to_uppercase();
      match (up.next(), up.next()) {
        (Some(u), None) => u,
        _ => c,
      }
    })
    .collect()
}

/// 按首个汉字拆分源名（缩写 / 中文标签），保留缩写内部的空格。
#[must_use]
pub fn split_source_code(source: &str) -> (&str, &str) {
  let (code, label) = source.split_at(source.find(is_han).unwrap_or(source.len()));
  (code.trim(), label.trim())
}

/// 提取译名开头的完整缩写；翻译调整了语序或改用不同分隔符时整段保留，
/// 不额外补缩写。
///
/// 源名本身只有缩写（如 `BPSK`、`MSK / GFSK`）时整段仍是缩写：译文与缩写
/// 相同返回空标签，缩写后直接跟标点或说明时只拆出后缀，其余情况整段保留，
/// 避免把同一个缩写渲染两遍。
#[must_use]
pub fn scheme_parts<'s, 'l>(source: &'s str, localized: &'l str) -> (&'s str, &'l str) {
  let (code, source_label) = split_source_code(source);
  let localized = localized.trim();
  match localized
    .strip_prefix(code)
    .and_then(|s| s.strip_prefix(' '))
  {
    Some(label) => (code, label.trim()),
    None if source_label.is_empty() => {
      if localized == code {
        (code, "")
      } else if let Some(rest) = localized.strip_prefix(code) {
        (code, rest.trim_start())
      } else {
        ("", localized)
      }
    }
    None => ("", localized),
  }
}

/// 中文词头后的拉丁名或符号单列；中文组合词和纯译文保持整段。
#[must_use]
pub fn split_term(localized: &str) -> (&str, Option<&str>) {
  match localized.split_once(' ') {
    Some((head, tail)) if has_cjk(head) && !tail.is_empty() && !has_cjk(tail) => (head, Some(tail)),
    _ => (localized, None),
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn ordinal_numbers_start_at_one_and_keep_all_digits() {
    assert_eq!(format_ordinal(0), "01");
    assert_eq!(format_ordinal(8), "09");
    assert_eq!(format_ordinal(9), "10");
    assert_eq!(format_ordinal(99), "100");
    assert_eq!(format_two_digits(0), "00");
    assert_eq!(format_two_digits(5), "05");
    assert_eq!(format_two_digits(100), "100");
  }

  #[test]
  fn first_token_strips_surrounding_whitespace_and_takes_the_first_word() {
    assert_eq!(first_token("80m RTTY。"), "80m");
    assert_eq!(first_token("  3.580 MHz "), "3.580");
    assert_eq!(first_token(""), "");
    assert_eq!(first_token("   "), "");
  }

  #[test]
  fn units_are_formatted_by_magnitude() {
    assert_eq!(format_units(0), "0");
    assert_eq!(format_units(1023), "1023");
    assert_eq!(format_units(1024), "1.0 K");
    assert_eq!(format_units(1536), "1.5 K");
    // 边界：刚好到 1M 就该换单位，而不是打「1024.0 K」。
    assert_eq!(format_units(1024 * 1024), "1.0 M");
    assert_eq!(format_units(3 * 1024 * 1024 / 2), "1.5 M");
  }

  #[test]
  fn collapse_matches_js_semantics() {
    assert_eq!(collapse_whitespace("  a \n\t b\u{3000}c  "), "a b c");
    assert_eq!(collapse_whitespace(""), "");
    assert_eq!(collapse_whitespace("\u{FEFF}x"), "x");
    assert_eq!(collapse_whitespace("a\u{0085}b"), "a\u{0085}b");
  }

  #[test]
  fn cjk_detection_covers_all_the_ranges_that_matter() {
    // 语义 key 与纯拉丁文本不含 CJK。
    for s in ["common.save", "tools.nec-imported", "Class B", "", "Ω ± ×"] {
      assert!(!has_cjk(s), "{s} 不应判为含 CJK");
    }
    // 基本区、扩展 A、兼容区、CJK 标点、全角符号都要认出来（用转义写，避免字形歧义）。
    for (name, s) in [
      ("基本区", "\u{4E00}"),
      ("扩展A", "\u{3400}"),
      ("兼容区", "\u{F900}"),
      ("CJK标点", "\u{3001}"),
      ("全角形式", "\u{FF08}"),
      ("保存", "保存"),
      ("中文+key", "保存 common.save"),
    ] {
      assert!(has_cjk(s), "{name} {s} 应判为含 CJK");
      assert!(is_cjk(s.chars().next().expect("非空")), "{name}");
    }
  }

  #[test]
  fn han_detection_ignores_punctuation_only_literals() {
    // 汉字就算（含扩展 A / 兼容区）。
    for s in ["保存", "\u{4E00}", "\u{3400}", "\u{F900}", "\u{4E00}()"] {
      assert!(has_han(s), "{s} 应判为含汉字");
    }
    // 纯标点 / 全角符号 / 拉丁：排版胶水，不该进词典。
    for s in [
      "",
      "、",
      "（）",
      "\u{3000}",
      "{}/{}（{:.0}%）",
      "Class B",
      "Ω",
    ] {
      assert!(!has_han(s), "{s} 不应判为含汉字");
    }
    // 与 has_cjk 的分界：标点不算 han，但仍是 CJK。
    assert!(has_cjk("、") && !has_han("、"));
  }

  #[test]
  fn format_ms_pads_minutes_and_hours() {
    assert_eq!(format_ms(0), "00:00");
    assert_eq!(format_ms(-5), "00:00");
    assert_eq!(format_ms(61_000), "01:01");
    assert_eq!(format_ms(3_661_000), "01:01:01");
  }

  #[test]
  fn source_code_splits_at_the_first_han_character() {
    assert_eq!(split_source_code("AM 调幅"), ("AM", "调幅"));
    assert_eq!(
      split_source_code("DSB / SSB 单边带"),
      ("DSB / SSB", "单边带")
    );
    assert_eq!(split_source_code(" AM 㐀"), ("AM", "㐀"));
    assert_eq!(split_source_code(" FM "), ("FM", ""));
    assert_eq!(split_source_code("调幅"), ("", "调幅"));
  }

  #[test]
  fn scheme_parts_strip_only_a_complete_prefix() {
    assert_eq!(
      scheme_parts("AM 调幅", "AM (amplitude modulation)"),
      ("AM", "(amplitude modulation)")
    );
    assert_eq!(
      scheme_parts("DSB / SSB 单边带", "DSB / SSB de banda lateral única"),
      ("DSB / SSB", "de banda lateral única")
    );
    assert_eq!(scheme_parts("AM 调幅", "AMX mode"), ("", "AMX mode"));
    assert_eq!(
      scheme_parts("AM 调幅", " Modulación AM "),
      ("", "Modulación AM")
    );
    // 源名本身只有缩写：整段保留为缩写，译文与缩写相同则标签为空。
    assert_eq!(scheme_parts("BPSK", "BPSK"), ("BPSK", ""));
    assert_eq!(scheme_parts("MSK / GFSK", "MSK / GFSK"), ("MSK / GFSK", ""));
    // 缩写后直接跟标点或语序不同：不能把缩写渲染两遍。
    assert_eq!(
      scheme_parts("BPSK", "BPSK（二进制相移键控）"),
      ("BPSK", "（二进制相移键控）")
    );
    assert_eq!(
      scheme_parts("MSK / GFSK", "MSK / GFSK（最小频移键控）"),
      ("MSK / GFSK", "（最小频移键控）")
    );
    assert_eq!(
      scheme_parts("BPSK", "二进制相移键控 BPSK"),
      ("", "二进制相移键控 BPSK")
    );
    assert_eq!(
      scheme_parts("ASK 幅移键控", "ASK (amplitude-shift keying)"),
      ("ASK", "(amplitude-shift keying)")
    );
  }

  #[test]
  fn bilingual_terms_keep_only_non_cjk_suffixes_separate() {
    assert_eq!(split_term("载波 Carrier"), ("载波", Some("Carrier")));
    assert_eq!(split_term("调制指数 m / β"), ("调制指数", Some("m / β")));
    assert_eq!(
      split_term("捕获效应 Capture"),
      ("捕获效应", Some("Capture"))
    );
    for term in [
      "预加重 / 去加重",
      "载波 （Carrier）",
      "载波 ",
      "Carrier",
      "Capture effect",
    ] {
      assert_eq!(split_term(term), (term, None));
    }
  }
}
