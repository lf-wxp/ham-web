//! 只保留上一次构建的压缩副本。Trunk 会清空发布目录，缓存放在 Cargo 目标目录，
//! 不存路径，也不把旧文件名带进新版本。缓存损坏或无法读写不影响重新生成发布产物。

use std::collections::BTreeMap;
use std::fs::File;
use std::io::{BufRead, BufReader, Read, Seek, SeekFrom, Write};
use std::path::{Path, PathBuf};

use anyhow::Result;
use sha2::{Digest, Sha256};

use crate::fsutil::AtomicFile;

pub(super) type Key = [u8; 32];
pub(super) type Pair = [Vec<u8>; 2];

pub(super) fn location(root: &Path, dist: &Path) -> Option<PathBuf> {
  if std::env::var_os("HAM_PRECOMPRESS_CACHE").is_some_and(|v| v == "0") {
    return None;
  }
  let target = std::env::var_os("CARGO_TARGET_DIR")
    .filter(|v| !v.is_empty())
    .map_or_else(|| root.join("target"), PathBuf::from)
    .canonicalize()
    .ok()?;
  if target.starts_with(dist.canonicalize().ok()?) {
    return None;
  }
  Some(target.join(".ham-precompress"))
}

// 一份摘要同时覆盖编码器依赖、参数、所有原文指纹、长度和压缩字节。更换格式需升级版本。
fn checksum() -> Sha256 {
  Sha256::new()
    .chain_update(b"ham-precompress-v1")
    .chain_update(super::BR_QUALITY.to_le_bytes())
    .chain_update(super::BR_WINDOW.to_le_bytes())
    .chain_update(super::GZIP_LEVEL.to_le_bytes())
    .chain_update(include_bytes!("../../../../Cargo.lock"))
}

struct Blob {
  offset: u64,
  len: usize,
  digest: Key,
}

impl Blob {
  fn scan(file: &mut BufReader<File>, checksum: &mut Sha256) -> Option<Self> {
    let mut bytes = [0; 8];
    file.read_exact(&mut bytes).ok()?;
    checksum.update(bytes);
    let len = u64::from_le_bytes(bytes);
    let offset = file.stream_position().ok()?;
    // 长度字段未经校验，不能直接拿来分配内存。
    let mut data = file.take(len);
    let mut digest = Sha256::new();
    while data.limit() > 0 {
      let chunk = data.fill_buf().ok()?;
      if chunk.is_empty() {
        return None;
      }
      checksum.update(chunk);
      digest.update(chunk);
      let n = chunk.len();
      data.consume(n);
    }
    Some(Self {
      offset,
      len: usize::try_from(len).ok()?,
      digest: digest.finalize().into(),
    })
  }

  fn read(&self, file: &mut BufReader<File>) -> Option<Vec<u8>> {
    file.seek(SeekFrom::Start(self.offset)).ok()?;
    let mut bytes = vec![0; self.len];
    file.read_exact(&mut bytes).ok()?;
    // 同一打开的文件不受并行构建 rename 的影响；原地损坏仍须回退到重新压缩。
    (Sha256::digest(&bytes)[..] == self.digest).then_some(bytes)
  }
}

struct Snapshot {
  file: BufReader<File>,
  index: BTreeMap<Key, [Blob; 2]>,
}

impl Snapshot {
  fn open(path: &Path) -> Option<Self> {
    let mut file = BufReader::new(File::open(path).ok()?);
    let mut expected = [0; 32];
    file.read_exact(&mut expected).ok()?;
    let mut digest = checksum();
    let mut index = BTreeMap::new();
    while !file.fill_buf().ok()?.is_empty() {
      let mut key = [0; 32];
      file.read_exact(&mut key).ok()?;
      digest.update(key);
      let br = Blob::scan(&mut file, &mut digest)?;
      let gz = Blob::scan(&mut file, &mut digest)?;
      if index.insert(key, [br, gz]).is_some() {
        return None;
      }
    }
    (digest.finalize()[..] == expected).then_some(Self { file, index })
  }
}

struct Writer {
  out: AtomicFile,
  digest: Sha256,
}

impl Writer {
  fn new(path: &Path) -> Result<Self> {
    let mut out = AtomicFile::create(path)?;
    out.file.write_all(&[0; 32])?;
    Ok(Self {
      out,
      digest: checksum(),
    })
  }

  fn append(&mut self, key: &Key, pair: &Pair) -> Result<()> {
    self.out.file.write_all(key)?;
    self.digest.update(key);
    for data in pair {
      let len = (data.len() as u64).to_le_bytes();
      self.out.file.write_all(&len)?;
      self.out.file.write_all(data)?;
      self.digest.update(len);
      self.digest.update(data);
    }
    Ok(())
  }

  fn finish(mut self) -> Result<()> {
    self.out.file.rewind()?;
    self.out.file.write_all(&self.digest.finalize())?;
    self.out.commit()
  }
}

pub(super) struct Cache {
  old: Option<Snapshot>,
  next: Option<Writer>,
}

impl Cache {
  pub(super) fn open<'a>(path: Option<&Path>, keys: impl Iterator<Item = &'a Key>) -> Self {
    let old = path.and_then(Snapshot::open);
    let unchanged = old.as_ref().is_some_and(|s| s.index.keys().eq(keys));
    let next = path.filter(|_| !unchanged).and_then(|p| {
      Writer::new(p)
        .inspect_err(|e| eprintln!("无法创建预压缩缓存：{e:#}"))
        .ok()
    });
    Self { old, next }
  }

  pub(super) fn get(&mut self, key: &Key) -> Option<Pair> {
    let snapshot = self.old.as_mut()?;
    let [br, gz] = snapshot.index.get(key)?;
    Some([br.read(&mut snapshot.file)?, gz.read(&mut snapshot.file)?])
  }

  pub(super) fn append(&mut self, key: &Key, pair: &Pair) {
    if let Some(writer) = &mut self.next
      && let Err(e) = writer.append(key, pair)
    {
      eprintln!("预压缩缓存写入失败：{e:#}");
      self.next = None;
    }
  }

  pub(super) fn finish(self) {
    drop(self.old);
    if let Some(writer) = self.next
      && let Err(e) = writer.finish()
    {
      eprintln!("预压缩缓存替换失败：{e:#}");
    }
  }
}

#[cfg(test)]
mod tests {
  use std::fs;

  use super::*;
  use crate::fsutil::TestDir;

  #[test]
  fn indexed_reads_accept_v1_and_detect_damage_after_indexing() -> Result<()> {
    let dir = TestDir::new()?;
    let path = dir.join("cache");
    let key = [1; 32];
    let pair = [vec![2; 32_769], vec![3; 17]];
    // 沿用旧版一次拼接的格式，用跨缓冲区的记录核对偏移与摘要。
    let mut payload = key.to_vec();
    for bytes in &pair {
      payload.extend_from_slice(&(bytes.len() as u64).to_le_bytes());
      payload.extend_from_slice(bytes);
    }
    let mut bytes = checksum().chain_update(&payload).finalize().to_vec();
    bytes.extend(payload);
    fs::write(&path, &bytes)?;
    let mut cache = Cache::open(Some(&path), [&key].into_iter());
    assert!(cache.next.is_none(), "全部命中不应重写缓存");
    assert_eq!(cache.get(&key), Some(pair));
    *bytes.last_mut().unwrap() ^= 1;
    fs::write(&path, &bytes)?;
    assert!(cache.get(&key).is_none());
    Ok(())
  }

  #[test]
  fn truncated_cache_and_impossible_lengths_are_misses() -> Result<()> {
    let dir = TestDir::new()?;
    let path = dir.join("cache");
    let mut bytes = vec![0; 64];
    bytes.extend_from_slice(&u64::MAX.to_le_bytes());
    for end in [0, 31, 33, 69, bytes.len()] {
      fs::write(&path, &bytes[..end])?;
      assert!(Snapshot::open(&path).is_none());
    }
    Ok(())
  }

  #[test]
  fn unfinished_snapshot_keeps_previous_cache_and_removes_temporary_file() -> Result<()> {
    let dir = TestDir::new()?;
    let path = dir.join("cache");
    fs::write(&path, b"old")?;
    let mut writer = Writer::new(&path)?;
    writer.append(&[1; 32], &[vec![2], vec![3]])?;
    drop(writer);
    assert_eq!(fs::read(&path)?, b"old");
    assert_eq!(fs::read_dir(&*dir)?.count(), 1);
    Ok(())
  }
}
