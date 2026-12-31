//! 路径与 JSON 读写工具。

use std::fs;
use std::io::{ErrorKind, Write};
use std::path::{Path, PathBuf};

use anyhow::{Context, Result};
use serde::Serialize;
use serde::de::DeserializeOwned;

/// 项目内常用路径。
#[derive(Debug, Clone)]
pub struct Paths {
  /// 仓库根目录
  pub root: PathBuf,
  /// `public/`
  pub public: PathBuf,
  /// `public/questions/`
  pub questions: PathBuf,
  /// `data/explanations.json`
  pub explanations: PathBuf,
  /// `data/glossary/`（按分类拆分的术语表目录）
  pub glossary_dir: PathBuf,
}

impl Paths {
  pub fn new(root: &Path) -> Self {
    let public = root.join("public");
    Self {
      root: root.to_path_buf(),
      questions: public.join("questions"),
      public,
      explanations: root.join("data").join("explanations.json"),
      glossary_dir: root.join("data").join("glossary"),
    }
  }

  /// 题库 JSON 文件路径（`A`/`B`/`C`/`full`）。
  pub fn bank_json(&self, name: &str) -> PathBuf {
    self.questions.join(format!("{name}.json"))
  }
}

/// 解析项目根目录：显式参数 > 从当前目录向上查找 `Makefile.toml` > 编译期路径。
pub fn project_root(explicit: Option<PathBuf>) -> Result<PathBuf> {
  if let Some(root) = explicit {
    return Ok(root);
  }
  let cwd = std::env::current_dir().context("failed to read current dir")?;
  if let Some(found) = cwd.ancestors().find(|p| p.join("Makefile.toml").is_file()) {
    return Ok(found.to_path_buf());
  }
  Ok(Path::new(env!("CARGO_MANIFEST_DIR")).join("../.."))
}

pub fn read_json<T: DeserializeOwned>(path: &Path) -> Result<T> {
  let raw =
    fs::read_to_string(path).with_context(|| format!("failed to read {}", path.display()))?;
  serde_json::from_str(&raw).with_context(|| format!("failed to parse {}", path.display()))
}

/// 并行读取大量小文件时按连续区间分工，按输入顺序合并。守卫的首个错误、行号与
/// 截断后的证据列表不能随线程调度变化；小目录不值得单独开线程。
pub fn read_sources(paths: &[PathBuf]) -> Result<Vec<String>> {
  let read = |batch: &[PathBuf]| {
    batch
      .iter()
      .map(|p| fs::read_to_string(p).with_context(|| format!("读取 {} 失败", p.display())))
      .collect::<Result<Vec<_>>>()
  };
  let jobs = std::thread::available_parallelism()
    .map_or(1, usize::from)
    .min(4);
  if jobs == 1 || paths.len() < 64 {
    return read(paths);
  }
  std::thread::scope(|scope| {
    let mut handles = Vec::new();
    for batch in paths.chunks(paths.len().div_ceil(jobs)) {
      handles.push(std::thread::Builder::new().spawn_scoped(scope, move || read(batch))?);
    }
    let mut texts = Vec::with_capacity(paths.len());
    for handle in handles {
      texts.extend(
        handle
          .join()
          .map_err(|_| anyhow::anyhow!("读取源码的线程异常退出"))??,
      );
    }
    Ok(texts)
  })
}

/// 原子写：先写同目录下的临时文件，再 `rename` 覆盖目标。
///
/// 词典 JSON（`data/i18n/{lang}/{domain}.json`、`data/knowledge-i18n/{lang}/*.json`）
/// 是手写入库的。直接 `fs::write` 是「先截断再写」：进程在
/// 中间被 kill、磁盘满或 OOM 就会留下半截 JSON，下一次 `load_entries` 直接解析失败，
/// 而那份手写内容不可自愈（也没有 `.bak` 可回滚）。`rename` 在同一文件系统上是原子的：
/// 要么旧内容、要么新内容，读者永远看不到半个文件。
pub struct AtomicFile {
  pub file: fs::File,
  tmp: PathBuf,
  target: PathBuf,
  committed: bool,
}

impl AtomicFile {
  pub fn create(path: &Path) -> Result<Self> {
    if let Some(dir) = path.parent() {
      fs::create_dir_all(dir).with_context(|| format!("failed to create {}", dir.display()))?;
    }
    // 后缀刻意不是 `.json`，否则会被词典目录的 `*.json` 扫描捞进去。
    let name = path
      .file_name()
      .context("缺少目标文件名")?
      .to_string_lossy();
    let tmp = path.with_file_name(format!("{name}.tmp{}", std::process::id()));
    let file =
      fs::File::create_new(&tmp).with_context(|| format!("无法创建临时文件 {}", tmp.display()))?;
    Ok(Self {
      file,
      tmp,
      target: path.to_path_buf(),
      committed: false,
    })
  }

  pub fn commit(mut self) -> Result<()> {
    fs::rename(&self.tmp, &self.target)
      .with_context(|| format!("无法替换 {}", self.target.display()))?;
    self.committed = true;
    Ok(())
  }
}

impl Drop for AtomicFile {
  fn drop(&mut self) {
    if !self.committed {
      let _ = fs::remove_file(&self.tmp);
    }
  }
}

fn write_bytes_atomic(path: &Path, bytes: &[u8]) -> Result<()> {
  let mut out = AtomicFile::create(path)?;
  out
    .file
    .write_all(bytes)
    .with_context(|| format!("无法写入 {}", path.display()))?;
  out.commit()
}

/// 以 2 空格缩进写 JSON（与 `JSON.stringify(v, null, 2)` 输出一致）。
///
/// 末尾补一个换行：仓库里的 JSON 都以换行结尾，缺了会让每次提交都带一个
/// 「\ No newline at end of file」噪声，也会让 `git diff` 出现整行重写。
pub fn write_json<T: Serialize + ?Sized>(path: &Path, value: &T) -> Result<()> {
  let mut text = serde_json::to_string_pretty(value)?;
  text.push('\n');
  write_bytes_atomic(path, text.as_bytes())
}

/// 与 [`write_json`] 相同，但内容未变时不落盘（返回是否写过）。
///
/// 回填译文常是「改 3 条、涉及 1 个域」，若把其余域也重写一遍，键序或空格的
/// 细微差别会带出成片无关 diff，淹没真正要评审的那几行。
pub fn write_json_if_changed<T: Serialize + ?Sized>(path: &Path, value: &T) -> Result<bool> {
  let mut text = serde_json::to_string_pretty(value)?;
  text.push('\n');
  write_bytes_if_changed(path, text.as_bytes())
}

/// 与 [`write_json_if_changed`] 同理的字节版（图片、二进制产物、样式与生成的源码等）。
///
/// 生成物多半落在 trunk 监听的目录（`public/questions`、`public/data/i18n`、`style/`、
/// `src/`）：内容没变也重写会更新 mtime，触发整站 dev 重建并和正在跑的 cargo 构建
/// 抢 `target/` 锁。原子写保证 trunk 或开发服务器不会读到写了一半的文件。
pub fn write_bytes_if_changed(path: &Path, bytes: &[u8]) -> Result<bool> {
  match fs::read(path) {
    Ok(old) if old == bytes => return Ok(false),
    Err(err) if err.kind() != ErrorKind::NotFound => {
      return Err(err).with_context(|| format!("无法比较已有文件 {}", path.display()));
    }
    _ => {}
  }
  write_bytes_atomic(path, bytes)?;
  Ok(true)
}

#[cfg(test)]
pub struct TestDir(PathBuf);

#[cfg(test)]
impl TestDir {
  pub fn new() -> std::io::Result<Self> {
    use std::sync::atomic::{AtomicU64, Ordering};
    use std::time::{SystemTime, UNIX_EPOCH};

    static NEXT: AtomicU64 = AtomicU64::new(0);
    let now = SystemTime::now()
      .duration_since(UNIX_EPOCH)
      .unwrap_or_default();
    let prefix = format!("ham-web-tools-{}-{}", std::process::id(), now.as_nanos());
    let mut builder = fs::DirBuilder::new();
    #[cfg(unix)]
    std::os::unix::fs::DirBuilderExt::mode(&mut builder, 0o700);
    // 即便 PID 重用或系统时钟回拨，也只接管本次独占创建成功的目录。
    loop {
      let id = NEXT.fetch_add(1, Ordering::Relaxed);
      let path = std::env::temp_dir().join(format!("{prefix}-{id}"));
      match builder.create(&path) {
        Ok(()) => return Ok(Self(path)),
        Err(e) if e.kind() == ErrorKind::AlreadyExists => continue,
        Err(e) => return Err(e),
      }
    }
  }
}

#[cfg(test)]
impl std::ops::Deref for TestDir {
  type Target = Path;

  fn deref(&self) -> &Path {
    &self.0
  }
}

#[cfg(test)]
impl Drop for TestDir {
  fn drop(&mut self) {
    let _ = fs::remove_dir_all(&self.0);
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn test_dirs_are_exclusive_and_drop_only_their_own_files() -> Result<()> {
    let first = TestDir::new()?;
    let second = TestDir::new()?;
    fs::write(first.join("keep"), b"1")?;
    fs::write(second.join("remove"), b"2")?;
    let path = second.to_path_buf();
    drop(second);
    assert!(!path.exists());
    assert_eq!(fs::read(first.join("keep"))?, b"1");
    Ok(())
  }

  #[test]
  fn parallel_sources_keep_order_and_report_first_missing_file() -> Result<()> {
    let dir = TestDir::new()?;
    fs::write(dir.join("a"), "甲")?;
    fs::write(dir.join("b"), "乙")?;
    let mut paths: Vec<_> = (0..73)
      .map(|i| dir.join(if i % 2 == 0 { "a" } else { "b" }))
      .collect();
    assert_eq!(read_sources(&paths)?.concat(), "甲乙".repeat(36) + "甲");
    paths[17] = dir.join("first.rs");
    paths[71] = dir.join("last.rs");
    assert!(
      read_sources(&paths)
        .unwrap_err()
        .to_string()
        .contains("first.rs")
    );
    Ok(())
  }

  #[test]
  fn unchanged_bytes_skip_replacement_and_failed_write_preserves_previous_pack() -> Result<()> {
    let pid = std::process::id();
    let dir = TestDir::new()?;
    let path = dir.join("en.json");
    let tmp = dir.join(format!("en.json.tmp{pid}"));
    assert!(write_bytes_if_changed(&path, b"{}")?);
    // 占住临时文件：相同内容根本不会尝试写，内容变化则必须报错且不能截断原件。
    fs::write(&tmp, b"occupied")?;
    assert!(!write_bytes_if_changed(&path, b"{}")?);
    assert!(write_bytes_if_changed(&path, b"[]").is_err());
    assert_eq!(fs::read(&path)?, b"{}");
    assert_eq!(fs::read(&tmp)?, b"occupied");
    fs::remove_file(tmp)?;
    assert!(write_bytes_if_changed(&path, b"[]")?);
    assert_eq!(fs::read(&path)?, b"[]");
    Ok(())
  }
}
