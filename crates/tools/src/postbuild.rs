//! Trunk 构建后处理：
//!
//! 1. 生成 `sw.js`：预缓存全部静态资源（带内容哈希的版本号），题库 JSON 走 NetworkFirst，
//!    题目图片走 StaleWhileRevalidate，**运行时语言包**（`data/i18n/*.json`）同样按需
//!    缓存而不预取（否则中文用户也要为 en / es 付约 400 KB），页面导航离线回退到
//!    `index.html`；
//! 2. 生成 `sitemap.xml`；
//! 3. 把 `index.html` 中的 `__SITE_URL__` 替换为实际站点地址；
//! 4. 把各题库文件的内容哈希写入 `questions/config.json`（`rev`），并导出 `changelog.json`；
//! 5. 为文本类资源（wasm / js / css / json / svg / html）预生成 `.br`（质量 11）与 `.gz`
//!    （级别 9），由服务端 `ServeDir::precompressed_*` 直接返回，比运行时压缩更小且不耗 CPU。

use std::collections::BTreeMap;
use std::fmt::Write as _;
use std::fs;
use std::io::Read;
use std::path::{Path, PathBuf};

use anyhow::{Context, Result, ensure};
use ham_web_core::{Bank, BankConfig, QuestionItem, QuestionSearchEntry, changelog};
use serde::Serialize;
use sha2::{Digest, Sha256};
use walkdir::WalkDir;

mod cache;

const SW_TEMPLATE: &str = include_str!("../templates/sw.js");

/// 不进入预缓存的文件。
///
/// 语言包（`data/i18n/*.json`）**故意排除**：预缓存清单会被 `sw.js` 的 `install`
/// 无条件 `cache.addAll` 拉一遍，而中文用户（默认语言，词典全量内嵌）根本用不到
/// en / es 两个包（合计约 400 KB）。它们改走 `sw.js` 的运行时缓存按需拉取，
/// 详见 `templates/sw.js` 的 `RUNTIME.i18n`。
///
/// KaTeX（`katex/`：脚本 + 样式 + 20 个字体，约 550 KB）同理排除：只有公式页才用，
/// 由 `index.html` 在首次出现 `[data-tex]` 时按需注入，离线走 `sw.js` 的 `RUNTIME.katex`。
///
/// 题库的**聚合产物**（`full.json` / `search-index.json`）同理排除：全站搜索与整卷
/// 模拟都是按需加载的（见 `core/question.rs` 的 `search-index` 说明），预取等于让
/// 每个用户（包括从不用搜索的人）在 install 阶段付 1.6 MB + 1.7 MB。
/// `/questions/*.json` 已被 `sw.js` 的 `RUNTIME.questions` 覆盖，离线仍可用。
/// 现代风专用字体（Bricolage / Plex Mono / Noto Sans SC Display，合计约 750 KB）。
///
/// 不进预缓存：默认界面是像素风，用不到它们；而这些文件带 `unicode-range`，浏览器本来就只会按
/// 页面实际用到的字符懒加载 —— 预缓存会在 install 阶段把全部 12 个文件拉一遍，等于把懒加载
/// 白做，还和 wasm 抢首访带宽。改由 `sw.js` 的 `RUNTIME.fonts` 在首次真正请求时缓存。
fn is_modern_font(rel: &str) -> bool {
  ["bricolage-", "plex-mono-", "noto-sans-sc-display-"]
    .iter()
    .any(|prefix| {
      rel
        .strip_prefix("fonts/")
        .is_some_and(|name| name.starts_with(prefix))
    })
}

fn is_excluded(rel: &str) -> bool {
  is_precompressed(rel)
    || rel == "sw.js"
    || rel == "sitemap.xml"
    || rel == "questions/full.json"
    || rel == "questions/search-index.json"
    || (rel.starts_with("data/i18n/") && rel.ends_with(".json"))
    || rel.starts_with("katex/")
    || is_modern_font(rel)
    || rel.ends_with(".map")
    // 来源戳（`*.source.json`）是构建元数据。正常走 `data/provenance/`，不会出现在 dist；
    // 这里是第二道防线：万一将来有人把它放回 `public/`，也不会进预缓存——
    // 否则它的 `fetched_at` 每次生成都变，会让所有用户重下整个预缓存。
    || rel.ends_with(".source.json")
    || rel.rsplit('/').next().is_some_and(|f| f.starts_with('.'))
}

#[derive(Serialize)]
struct Entry {
  url: String,
  revision: String,
}

/// 预压缩产物。
fn is_precompressed(rel: &str) -> bool {
  rel.ends_with(".br") || rel.ends_with(".gz")
}

/// 值得预压缩的文本类资源。
fn is_compressible(rel: &str) -> bool {
  const EXT: &[&str] = &[
    ".wasm", ".js", ".css", ".json", ".svg", ".html", ".xml", ".txt", ".bin",
  ];
  EXT.iter().any(|e| rel.ends_with(e))
}

/// 小于该大小的文件不压缩（收益不抵额外请求协商与磁盘占用）。
const MIN_COMPRESS_BYTES: usize = 1024;
const BR_QUALITY: i32 = 11;
const BR_WINDOW: i32 = 24;
const GZIP_LEVEL: u32 = 9;

fn brotli_bytes(data: &[u8]) -> Result<Vec<u8>> {
  let mut out = Vec::new();
  let params = brotli::enc::BrotliEncoderParams {
    quality: BR_QUALITY,
    lgwin: BR_WINDOW,
    ..Default::default()
  };
  brotli::BrotliCompress(&mut std::io::Cursor::new(data), &mut out, &params)?;
  Ok(out)
}

fn gzip_bytes(data: &[u8]) -> Result<Vec<u8>> {
  use std::io::Write as _;
  let mut enc = flate2::write::GzEncoder::new(Vec::new(), flate2::Compression::new(GZIP_LEVEL));
  enc.write_all(data)?;
  Ok(enc.finish()?)
}

fn compression_jobs(value: Option<&std::ffi::OsStr>, cpus: usize) -> Result<usize> {
  let Some(value) = value else {
    return Ok(cpus.clamp(1, 4));
  };
  value
    .to_str()
    .and_then(|s| s.parse().ok())
    .filter(|n| (1..=4).contains(n))
    .context("HAM_PRECOMPRESS_JOBS 必须为 1 到 4 之间的整数")
}

fn fingerprint(path: &Path) -> Result<(cache::Key, usize)> {
  let mut file = fs::File::open(path).with_context(|| format!("无法打开 {}", path.display()))?;
  let mut hash = Sha256::new();
  let mut buf = [0; 16 * 1024];
  let mut size = 0;
  loop {
    let n = file
      .read(&mut buf)
      .with_context(|| format!("无法读取 {}", path.display()))?;
    if n == 0 {
      return Ok((hash.finalize().into(), size));
    }
    hash.update(&buf[..n]);
    size += n;
  }
}

fn remove_stale(target: &Path) -> Result<()> {
  match fs::remove_file(target) {
    Ok(()) => Ok(()),
    Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(()),
    Err(e) => Err(e).with_context(|| format!("无法移除旧压缩副本 {}", target.display())),
  }
}

struct Sources {
  size: usize,
  paths: Vec<PathBuf>,
}

fn compression_sources(dist: &Path) -> Result<BTreeMap<cache::Key, Sources>> {
  let mut groups = BTreeMap::new();
  for entry in WalkDir::new(dist) {
    let entry = entry?;
    if !entry.file_type().is_file() {
      continue;
    }
    let path = entry.path();
    let rel = path
      .strip_prefix(dist)?
      .to_string_lossy()
      .replace('\\', "/");
    if is_precompressed(&rel) || !is_compressible(&rel) {
      continue;
    }
    let (key, size) = fingerprint(path)?;
    if size < MIN_COMPRESS_BYTES {
      // 复用旧 dist 重跑时，文件缩到阈值以下也要清掉上次留下的压缩副本，否则
      // `ServeDir::precompressed_*` 会继续返回旧内容。
      for ext in ["br", "gz"] {
        remove_stale(&path.with_added_extension(ext))?;
      }
      continue;
    }
    // Trunk 的文件名可能改变；index.html 与 license.html 等相同内容也只需编码一次。
    groups
      .entry(key)
      .or_insert_with(|| Sources {
        size,
        paths: Vec::new(),
      })
      .paths
      .push(entry.into_path());
  }
  Ok(groups)
}

fn compress_file(path: &Path, key: &cache::Key) -> Result<cache::Pair> {
  let data = fs::read(path).with_context(|| format!("无法读取 {}", path.display()))?;
  ensure!(
    Sha256::digest(&data)[..] == *key,
    "压缩前原文已变化：{}",
    path.display()
  );
  Ok([brotli_bytes(&data)?, gzip_bytes(&data)?])
}

fn publish(sources: &Sources, key: &cache::Key, pair: &cache::Pair) -> Result<[usize; 2]> {
  let mut totals = [0; 2];
  for path in &sources.paths {
    // 编码可能耗时数十秒；缓存命中和同内容的其它路径也须核实，不能只检查代表文件。
    ensure!(
      fingerprint(path)?.0 == *key,
      "预压缩期间原文已变化：{}",
      path.display()
    );
    for ((ext, bytes), total) in ["br", "gz"].into_iter().zip(pair).zip(&mut totals) {
      let target = path.with_added_extension(ext);
      if bytes.len() * 10 < sources.size * 9 {
        *total += bytes.len();
        crate::fsutil::write_bytes_if_changed(&target, bytes)?;
      } else {
        *total += sources.size;
        remove_stale(&target)?;
      }
    }
  }
  Ok(totals)
}

fn compress_groups(
  groups: BTreeMap<cache::Key, Sources>,
  cache_path: Option<&Path>,
  jobs: usize,
) -> Result<usize> {
  use std::sync::Mutex;
  use std::sync::atomic::{AtomicUsize, Ordering};

  struct State {
    cache: cache::Cache,
    generated: usize,
    br: usize,
    gz: usize,
  }
  let state = Mutex::new(State {
    cache: cache::Cache::open(cache_path, groups.keys()),
    generated: 0,
    br: 0,
    gz: 0,
  });
  let lock = || {
    state
      .lock()
      .map_err(|_| anyhow::anyhow!("预压缩缓存锁异常"))
  };
  let raw: usize = groups.values().map(|g| g.size * g.paths.len()).sum();
  // 大文件先开工，避免最后只剩主包 wasm。每个线程最多持有一份原文和一对压缩结果。
  let mut tasks: Vec<_> = groups.into_iter().collect();
  tasks.sort_unstable_by_key(|(_, group)| std::cmp::Reverse(group.size));
  let next = AtomicUsize::new(0);
  let worker = || -> Result<()> {
    while let Some((key, group)) = tasks.get(next.fetch_add(1, Ordering::Relaxed)) {
      // 只在读写共享缓存时持锁，原文与发布目录的访问和编码均可并行。
      let hit = lock()?.cache.get(key);
      let (pair, generated) = match hit {
        Some(pair) => (pair, 0),
        None => (compress_file(&group.paths[0], key)?, 1),
      };
      let [br, gz] = publish(group, key, &pair)?;
      let mut state = lock()?;
      state.cache.append(key, &pair);
      state.generated += generated;
      state.br += br;
      state.gz += gz;
    }
    Ok(())
  };
  std::thread::scope(|scope| -> Result<()> {
    let mut handles = Vec::new();
    for _ in 0..jobs.min(tasks.len()) {
      handles.push(std::thread::Builder::new().spawn_scoped(scope, || {
        worker().inspect_err(|_| next.store(tasks.len(), Ordering::Relaxed))
      })?);
    }
    let mut result = Ok(());
    for handle in handles {
      result = result.and(
        handle
          .join()
          .unwrap_or_else(|_| Err(anyhow::anyhow!("预压缩线程异常退出"))),
      );
    }
    result
  })?;
  let State {
    cache,
    generated,
    br,
    gz,
  } = state
    .into_inner()
    .map_err(|_| anyhow::anyhow!("预压缩缓存锁异常"))?;
  cache.finish();
  println!(
    "预压缩：新压 {generated} 份，复用 {} 份；{} KiB → br {} KiB / gz {} KiB",
    tasks.len() - generated,
    raw / 1024,
    br / 1024,
    gz / 1024
  );
  Ok(generated)
}

fn hex(bytes: &[u8]) -> String {
  bytes
    .iter()
    .fold(String::with_capacity(bytes.len() * 2), |mut s, b| {
      let _ = write!(s, "{b:02x}");
      s
    })
}

fn precache_manifest(dist: &Path) -> Result<Vec<Entry>> {
  let mut entries = Vec::new();
  for entry in WalkDir::new(dist).sort_by_file_name() {
    let entry = entry?;
    if !entry.file_type().is_file() {
      continue;
    }
    let rel = entry
      .path()
      .strip_prefix(dist)?
      .to_string_lossy()
      .replace('\\', "/");
    if is_excluded(&rel) {
      continue;
    }
    let digest = Sha256::digest(fs::read(entry.path())?);
    entries.push(Entry {
      url: format!("/{rel}"),
      revision: hex(&digest[..8]),
    });
  }
  Ok(entries)
}

/// 运行时语言包（`dist/data/i18n/*.json`）的内容指纹。
///
/// 这些文件不进预缓存清单，但要参与 `__CACHE_VERSION__`（理由见 `write_service_worker`）。
fn pack_fingerprint(dist: &Path) -> Result<String> {
  let mut files: Vec<std::path::PathBuf> = match fs::read_dir(dist.join("data/i18n")) {
    Ok(entries) => entries.filter_map(Result::ok).map(|e| e.path()).collect(),
    // 没有语言包目录（未跑 `i18n-pack` 的极简构建）：指纹为空，不影响其它资源。
    Err(_) => return Ok(String::new()),
  };
  files.sort();
  let mut hasher = Sha256::new();
  for path in files {
    if path.extension().is_none_or(|e| e != "json") {
      continue;
    }
    // 只哈希文件名（不含目录）：绝对路径会随构建目录变化，同一份源码在 CI 与本地
    // 构建出不同的 `__CACHE_VERSION__`，破坏产物可复现（本文件其它位置已把它当硬要求）。
    hasher.update(
      path
        .file_name()
        .unwrap_or_default()
        .to_string_lossy()
        .as_bytes(),
    );
    hasher.update(fs::read(&path)?);
  }
  Ok(hex(&hasher.finalize()))
}

fn write_service_worker(dist: &Path) -> Result<usize> {
  let manifest = precache_manifest(dist)?;
  let manifest_json = serde_json::to_string(&manifest)?;
  // 版本号要同时覆盖「预缓存清单」与「运行时语言包」两类内容：语言包不进清单
  // （理由见 `is_excluded`），但只改一条译文也必须让版本变，否则运行时缓存
  // `i18n-<版本>` 不会换新，线上会静默地一直用旧译文。
  let version =
    hex(&Sha256::digest(format!("{manifest_json}{}", pack_fingerprint(dist)?).as_bytes())[..8]);
  let sw = SW_TEMPLATE
    .replace("__CACHE_VERSION__", &version)
    .replace("__PRECACHE_MANIFEST__", &manifest_json);
  fs::write(dist.join("sw.js"), sw)?;
  println!(
    "Generated sw.js (version {version}, {} precached files)",
    manifest.len()
  );
  Ok(manifest.len())
}

fn write_sitemap(dist: &Path, site_url: &str) -> Result<()> {
  // `lastmod` 取**已入库的**当前版本日期，而不是 `Utc::now()`：后者让同一份源码两次
  // 构建产出不同的 `sitemap.xml` 字节，破坏产物可复现，也让镜像层缓存与产物指纹比对
  // 无谓失效（`write_changelog` 用的是同一个日期，两者口径一致）。
  let lastmod = changelog::current();
  // 页面清单来自能力注册表：新增页面只要注册一次，站点地图自动跟上。
  // 此前这里是一份手写数组，长期漏掉了大批新页面（且没人会发现）。
  let pages = ham_web_core::registry::sitemap_entries();
  let mut xml = String::from(
    "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n",
  );
  for (path, freq, priority) in &pages {
    let _ = write!(
      xml,
      "<url>\n<loc>{site_url}{path}</loc>\n<lastmod>{lastmod}</lastmod>\n<changefreq>{freq}</changefreq>\n<priority>{priority}</priority>\n</url>\n"
    );
  }
  xml.push_str("</urlset>\n");
  fs::write(dist.join("sitemap.xml"), xml)?;
  println!("Generated sitemap.xml ({} urls)", pages.len());
  Ok(())
}

fn stamp_bank_revisions(dist: &Path) -> Result<()> {
  let path = dist.join("questions/config.json");
  if !path.is_file() {
    return Ok(());
  }
  let mut cfg: BankConfig = serde_json::from_str(&fs::read_to_string(&path)?)
    .with_context(|| format!("failed to parse {}", path.display()))?;
  for v in &mut cfg.versions {
    for bank in Bank::ALL {
      let file = dist.join(v.resolve_url(bank).trim_start_matches('/'));
      // 读不到就不是「没有版本」，而是构建事故：留下空 rev 会让该题库的缓存永不失效，
      // 所以直接让构建失败，而不是只打一行警告。
      let data = fs::read(&file)
        .with_context(|| format!("题库文件 {} 读取失败，无法计算 rev", file.display()))?;
      let rev = hex(&Sha256::digest(data)[..4]);
      match bank {
        Bank::A => v.banks.a.rev = rev,
        Bank::B => v.banks.b.rev = rev,
        Bank::C => v.banks.c.rev = rev,
      }
    }
  }
  fs::write(&path, serde_json::to_string_pretty(&cfg)? + "\n")?;
  Ok(())
}

/// 导出更新日志，供旧版本页面在发现新版本时展示更新内容。
fn write_changelog(dist: &Path) -> Result<()> {
  fs::write(
    dist.join("changelog.json"),
    serde_json::to_string(&changelog::releases())?,
  )?;
  Ok(())
}

fn replace_site_url(dist: &Path, site_url: &str) -> Result<()> {
  let index = dist.join("index.html");
  let html =
    fs::read_to_string(&index).with_context(|| format!("failed to read {}", index.display()))?;
  // 模板里没有占位符说明 index.html 改版漏了 Open Graph 地址：静默成功会让线上分享卡片丢失。
  ensure!(
    html.contains("__SITE_URL__"),
    "{} 里没有 __SITE_URL__ 占位符",
    index.display()
  );
  fs::write(&index, html.replace("__SITE_URL__", site_url))?;
  Ok(())
}

/// `root` 为项目根目录：译文源文件 `data/knowledge-i18n/` 位于源码树而不是 `dist` 中，
/// 必须显式传入，不能依赖进程当前工作目录（否则换个目录执行会静默漏掉全部译文）。
pub fn run(root: &Path, dist: &Path, site_url: &str) -> Result<()> {
  ensure!(
    dist.join("index.html").is_file(),
    "{} 不存在，请先执行 trunk build",
    dist.join("index.html").display()
  );
  let site_url = site_url.trim_end_matches('/');
  // 空串 / 相对路径会让 sitemap 的 `<loc>` 变成相对地址（整个文件无效）、og:url 指向错误。
  ensure!(
    site_url.starts_with("http://") || site_url.starts_with("https://"),
    "--site-url 必须以 http:// 或 https:// 开头，得到 {site_url:?}"
  );
  let jobs = compression_jobs(
    std::env::var_os("HAM_PRECOMPRESS_JOBS").as_deref(),
    std::thread::available_parallelism().map_or(1, usize::from),
  )?;
  replace_site_url(dist, site_url)?;
  // .html 许可地址也使用应用壳，直接访问和刷新不能落回无主题的独立页面。
  fs::copy(dist.join("index.html"), dist.join("license.html"))?;
  write_sitemap(dist, site_url)?;
  stamp_bank_revisions(dist)?;
  write_question_search_index(dist)?;
  write_knowledge_i18n(root, dist)?;
  write_changelog(dist)?;
  write_service_worker(dist)?;
  compress_groups(
    compression_sources(dist)?,
    cache::location(root, dist).as_deref(),
    jobs,
  )?;
  Ok(())
}

/// 从各题库 JSON 提取精简搜索索引（题干 + 解析），供全站搜索按需加载。
///
/// 除了构建后处理写进 `dist/`，题库文本变化时（`cargo make dataset` /
/// `cargo make questions-normalize`）也会用同一函数刷新 `public/questions/search-index.json`。
pub(crate) fn write_question_search_index(dist: &Path) -> Result<()> {
  let mut entries: Vec<QuestionSearchEntry> = Vec::new();
  for bank in Bank::ALL {
    let path = dist.join(format!("questions/{bank}.json"));
    let Ok(data) = fs::read(&path) else {
      continue; // 该题库未随本次构建分发（部分数据集只有 A/B/C）
    };
    // 文件在、但解析不了 = 构建事故：静默跳过会产出「缺整个题库」的搜索索引，
    // 而条数日志看不出缺失。
    let questions: Vec<QuestionItem> = serde_json::from_slice(&data)
      .with_context(|| format!("解析 {} 失败（搜索索引需要它）", path.display()))?;
    for q in questions {
      let Some(id) = q.id_str() else {
        continue;
      };
      entries.push(QuestionSearchEntry {
        id: id.to_owned(),
        bank: bank.to_string(),
        q: q.question,
        exp: q.explanation.unwrap_or_default(),
      });
    }
  }
  let json = serde_json::to_vec(&entries)?;
  // `public/questions/search-index.json` 在 trunk 监听目录里：内容没变就不要改 mtime，
  // 否则每次刷新索引都会触发整站 dev 重建并抢构建锁。
  crate::fsutil::write_bytes_if_changed(&dist.join("questions/search-index.json"), &json)?;
  println!(
    "Generated questions/search-index.json ({} entries)",
    entries.len()
  );
  Ok(())
}

/// 把 `data/knowledge-i18n/{lang}/{module}.json` 合并为每种语言一个文件供前端按需加载。
///
/// 知识库正文按模块分批翻译，构建时再合并：这样翻译进度可以随时推进，而前端只需要
/// 关心「当前语言有没有这条译文」。源目录取自 `root`（源码树），与 `dist` 无关。
fn write_knowledge_i18n(root: &Path, dist: &Path) -> Result<()> {
  let src_dir = root.join("data/knowledge-i18n");
  let mut total = 0usize;
  for lang in ["en", "es"] {
    let lang_dir = src_dir.join(lang);
    let mut merged: BTreeMap<String, String> = BTreeMap::new();
    let Ok(entries) = fs::read_dir(&lang_dir) else {
      continue;
    };
    // `read_dir` 顺序不固定：先排序，重复键才不会因文件系统不同而「后读的覆盖先读的」，
    // 产物字节才可复现。
    let mut files: Vec<std::path::PathBuf> = entries
      .flatten()
      .map(|e| e.path())
      .filter(|p| p.extension().is_some_and(|x| x == "json"))
      .collect();
    files.sort();
    for p in files {
      let bytes = fs::read(&p).with_context(|| format!("failed to read {}", p.display()))?;
      let dict: BTreeMap<String, String> = serde_json::from_slice(&bytes)
        .with_context(|| format!("failed to parse {}", p.display()))?;
      for (k, v) in dict {
        // 同一个 key 出现在两个模块文件里说明译文源出了冲突，构建期就该暴露，
        // 而不是让某一份被静默覆盖。
        if let Some(prev) = merged.insert(k.clone(), v.clone())
          && prev != v
        {
          anyhow::bail!(
            "{lang}: 译文键 {k:?} 在多个模块文件里取值不一致（含 {}）",
            p.display()
          );
        }
      }
    }
    let out_dir = dist.join("data/knowledge-i18n");
    fs::create_dir_all(&out_dir)?;
    fs::write(
      out_dir.join(format!("{lang}.json")),
      serde_json::to_vec(&merged)?,
    )?;
    total += merged.len();
    println!(
      "Generated data/knowledge-i18n/{lang}.json ({} entries)",
      merged.len()
    );
  }
  if total == 0 {
    println!("No knowledge translations yet (data/knowledge-i18n/)");
  }
  Ok(())
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::fsutil::TestDir;

  #[test]
  fn excludes_non_precache_files() {
    assert!(is_excluded("sw.js"));
    assert!(is_excluded("questions/full.json"));
    assert!(is_excluded("questions/.DS_Store"));
    // 聚合产物都不预缓存：`install` 阶段的 `addAll` 是无条件拉取的，
    // 而搜索索引 1.7 MB 只在用户真的搜索时才需要（`RUNTIME.questions` 已覆盖离线）。
    assert!(is_excluded("questions/search-index.json"));
    assert!(!is_excluded("questions/A.json"));
    // 现代风字体按需缓存（`RUNTIME.fonts`），像素风字体与 Geist 仍预缓存。
    assert!(is_excluded("fonts/bricolage-latin.woff2"));
    assert!(is_excluded("fonts/plex-mono-latin-400.woff2"));
    assert!(is_excluded("fonts/noto-sans-sc-display-3.woff2"));
    assert!(!is_excluded("fonts/pixel-fusion-latin.woff2"));
    assert!(!is_excluded("fonts/geist-latin.woff2"));
    assert!(!is_excluded("index.html"));
    assert!(is_excluded("app_bg.wasm.br"));
    assert!(is_excluded("index.html.gz"));
    // 来源戳不进预缓存：它的 fetched_at 每次都变，会白白冲掉整个预缓存版本。
    assert!(is_excluded("questions/config.json.source.json"));
    assert!(is_excluded("dxcc-entities.bin.source.json"));
  }

  /// 语言包不进预缓存：预缓存会在 `install` 阶段被无条件拉一遍，中文用户不该为
  /// 用不到的 en / es 付约 400 KB（改走 `RUNTIME.i18n` 按需缓存）。
  #[test]
  fn excludes_runtime_language_packs() {
    assert!(is_excluded("data/i18n/en.json"));
    assert!(is_excluded("data/i18n/es.json"));
    assert!(is_excluded("data/i18n/en.json.br"));
    // 同目录下的非 JSON（若将来有）不在此列，避免误伤。
    assert!(!is_excluded("data/i18n/index.txt"));
    assert!(!is_excluded("data/glossary/en.json"));
  }

  /// KaTeX 不进预缓存：只有公式页用得到，却会让每个用户在 install 阶段多拉约 550 KB。
  #[test]
  fn excludes_katex_vendor_files() {
    assert!(is_excluded("katex/katex.min.js"));
    assert!(is_excluded("katex/katex.min.css"));
    assert!(is_excluded("katex/fonts/KaTeX_Main-Regular.woff2"));
    assert!(!is_excluded("katex_note.txt"));
  }

  /// 语言包必须参与 `__CACHE_VERSION__`：不进清单时只改译文不会让清单变，
  /// 若不额外带上内容哈希，运行时缓存不会换新，线上就会一直用旧译文。
  #[test]
  fn pack_fingerprint_tracks_content() {
    let dist = TestDir::new().unwrap();
    let dir = dist.join("data/i18n");
    // 目录不存在（未跑 `i18n-pack` 的极简构建）：指纹为空且不报错。
    assert_eq!(pack_fingerprint(&dist).unwrap(), "");
    fs::create_dir_all(&dir).unwrap();
    fs::write(dir.join("en.json"), r#"{"flat":{"a":"A"}}"#).unwrap();
    let first = pack_fingerprint(&dist).unwrap();
    assert!(!first.is_empty());
    assert_eq!(
      first,
      pack_fingerprint(&dist).unwrap(),
      "同一内容指纹应稳定"
    );
    fs::write(dir.join("en.json"), r#"{"flat":{"a":"B"}}"#).unwrap();
    assert_ne!(
      first,
      pack_fingerprint(&dist).unwrap(),
      "内容变了指纹必须变"
    );
  }

  #[test]
  fn stamps_bank_revisions() {
    let dist = TestDir::new().unwrap();
    fs::create_dir_all(dist.join("questions")).unwrap();
    let info = r#"{"path":"/questions/A.json","description":""}"#;
    let cfg = format!(
      r#"{{"version":"1","lastModified":"","versions":[{{"id":"v","name":"v","description":"","isLatest":true,"banks":{{"A":{info},"B":{info},"C":{info}}},"updatedAt":""}}]}}"#
    );
    fs::write(dist.join("questions/config.json"), cfg).unwrap();
    for bank in ["A", "B", "C"] {
      fs::write(dist.join(format!("questions/{bank}.json")), "[]").unwrap();
    }
    stamp_bank_revisions(&dist).unwrap();
    write_changelog(&dist).unwrap();
    let cfg: BankConfig =
      serde_json::from_str(&fs::read_to_string(dist.join("questions/config.json")).unwrap())
        .unwrap();
    let url = cfg.versioned_url("/questions/A.json");
    assert_eq!(url.len(), "/questions/A.json?v=".len() + 8, "{url}");
    let releases: Vec<changelog::Release> =
      serde_json::from_str(&fs::read_to_string(dist.join("changelog.json")).unwrap()).unwrap();
    assert_eq!(releases[0].date, changelog::current());
  }

  #[test]
  fn compression_roundtrips_and_shrinks() {
    let data = "业余无线电 CQ CQ DE BG4ABC ".repeat(200).into_bytes();
    let br = brotli_bytes(&data).unwrap();
    let gz = gzip_bytes(&data).unwrap();
    assert!(br.len() < data.len() / 10 && gz.len() < data.len() / 5);
    let mut back = Vec::new();
    brotli::BrotliDecompress(&mut std::io::Cursor::new(&br), &mut back).unwrap();
    assert_eq!(back, data);
    back.clear();
    flate2::read::GzDecoder::new(&gz[..])
      .read_to_end(&mut back)
      .unwrap();
    assert_eq!(back, data);
    assert!(is_compressible("x_bg.wasm") && !is_compressible("a.png"));
  }

  #[test]
  fn compression_cache_tracks_content_and_repairs_damaged_outputs() -> Result<()> {
    let dir = TestDir::new()?;
    let dist = dir.join("dist");
    fs::create_dir_all(&dist)?;
    let cache = dir.join("cache");
    let run = || compress_groups(compression_sources(&dist)?, Some(&cache), 2);
    let data = "CQ DE BG4ABC ".repeat(200);
    let source = dist.join("index.html");
    let copy = dist.join("license.html");
    fs::write(&source, &data)?;
    fs::write(&copy, &data)?;
    assert_eq!(run()?, 1, "两条路径只压一次");
    let br = dist.join("index.html.br");
    let gz = dist.join("index.html.gz");
    fs::write(&br, "坏副本")?;
    fs::remove_file(&gz)?;
    assert_eq!(run()?, 0);
    assert_eq!(fs::read(&br)?, brotli_bytes(data.as_bytes())?);
    assert_eq!(fs::read(&gz)?, gzip_bytes(data.as_bytes())?);

    let changed = data.replace("ABC", "XYZ");
    fs::write(&source, &changed)?;
    assert_eq!(run()?, 1, "等长改动也要失效");
    assert_eq!(fs::read(&br)?, brotli_bytes(changed.as_bytes())?);
    let mut damaged = fs::read(&cache)?;
    damaged[80] ^= 1;
    fs::write(&cache, damaged)?;
    assert_eq!(run()?, 2, "损坏不能静默命中");
    fs::write(&source, "小文件")?;
    assert_eq!(run()?, 0);
    assert!(!br.exists() && !gz.exists());
    fs::write(&source, &changed)?;
    assert_eq!(run()?, 1, "恢复的旧版本须重压，缓存只保留上一轮");
    Ok(())
  }

  #[test]
  fn compression_jobs_are_bounded_and_reject_invalid_overrides() -> Result<()> {
    assert_eq!(compression_jobs(None, 2)?, 2);
    assert_eq!(compression_jobs(None, 128)?, 4);
    for n in 1..=4 {
      assert_eq!(compression_jobs(Some(n.to_string().as_ref()), 8)?, n);
    }
    for invalid in ["", "-1", "0", "5", "auto"] {
      assert!(compression_jobs(Some(invalid.as_ref()), 8).is_err());
    }
    Ok(())
  }

  #[test]
  fn serial_parallel_and_cached_outputs_match_the_original_encoders() -> Result<()> {
    let dir = TestDir::new()?;
    let dist = dir.join("dist");
    fs::create_dir(&dist)?;
    let cache = dir.join("cache");
    let mut expected = Vec::new();
    for n in 0..5 {
      let path = dist.join(format!("{n}.txt"));
      let data = format!("CQ {n} ").repeat(3500).into_bytes();
      fs::write(&path, &data)?;
      expected.push((path.with_added_extension("br"), brotli_bytes(&data)?));
      expected.push((path.with_added_extension("gz"), gzip_bytes(&data)?));
    }
    for (jobs, path, count) in [
      (1, None, 5),
      (4, Some(cache.as_path()), 5),
      (2, Some(cache.as_path()), 0),
    ] {
      assert_eq!(
        compress_groups(compression_sources(&dist)?, path, jobs)?,
        count
      );
      for (path, bytes) in &expected {
        assert_eq!(&fs::read(path)?, bytes);
        fs::remove_file(path)?;
      }
    }
    Ok(())
  }

  #[test]
  fn equal_length_change_after_scan_never_poisons_the_cache() -> Result<()> {
    let dir = TestDir::new()?;
    let cache = dir.join("cache");
    let path = dir.join("main.js");
    fs::write(&path, [b'A'; 1024])?;
    let pending = compression_sources(&dir)?;
    fs::write(&path, [b'B'; 1024])?;
    let err = compress_groups(pending, Some(&cache), 1).unwrap_err();
    assert!(err.to_string().contains("main.js"));
    assert!(!cache.exists() && !path.with_added_extension("br").exists());
    assert_eq!(
      compress_groups(compression_sources(&dir)?, Some(&cache), 1)?,
      1
    );
    let other = dir.join("copy.js");
    fs::copy(&path, &other)?;
    let cached = compression_sources(&dir)?;
    fs::write(&other, [b'C'; 1024])?;
    let err = compress_groups(cached, Some(&cache), 1).unwrap_err();
    assert!(err.to_string().contains("copy.js"));
    assert!(!other.with_added_extension("br").exists());
    assert_eq!(
      compress_groups(compression_sources(&dir)?, Some(&cache), 1)?,
      1
    );
    Ok(())
  }

  /// `sitemap.xml` 必须**可复现**：`lastmod` 取已入库的版本日期，而不是构建时刻。
  ///
  /// 曾经用 `Utc::now()`：同一份源码两次构建产出不同字节，镜像层缓存与产物指纹比对
  /// 都会无谓失效（`sitemap` 本身不进预缓存，所以不影响 SW 版本号，但可复现性是硬要求）。
  #[test]
  fn sitemap_is_reproducible_and_uses_the_release_date() {
    let dir = TestDir::new().unwrap();
    let mut seen: Vec<String> = Vec::new();
    for run in 0..2 {
      let dist = dir.join(format!("run{run}"));
      fs::create_dir_all(&dist).unwrap();
      write_sitemap(&dist, "https://example.test").unwrap();
      seen.push(fs::read_to_string(dist.join("sitemap.xml")).unwrap());
    }
    assert_eq!(seen[0], seen[1], "两次构建的 sitemap 必须逐字节相同");
    assert!(
      seen[0].contains(&format!("<lastmod>{}</lastmod>", changelog::current())),
      "lastmod 应取版本日期而不是构建时刻：{}",
      seen[0].lines().take(6).collect::<Vec<_>>().join(" | ")
    );
    assert!(!seen[0].contains("T00:"), "lastmod 里不该出现构建时刻");
  }
}
