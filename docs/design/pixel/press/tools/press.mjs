#!/usr/bin/env node
/* PIXEL PRESS · press/tools/press.mjs · 生成 / 校验工具
   - build（默认）：从 docs/design/modern/s9/style/*.css 生成 press/s9-embed-base.css 与 press/s9-pages/<file>.css；
     press/s9-embed.css 为手写皮肤覆盖，不在此处生成。
   - check：校验生成物是否最新，以及 manifest / 页面文件 / 逐页文档 / 配色清单的一致性。
   用法：
     node docs/design/pixel/press/tools/press.mjs [build]
     node docs/design/pixel/press/tools/press.mjs check
     node docs/design/pixel/press/tools/press.mjs reference <文件>   （不拆分的对照样式，供 parity.mjs 使用） */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PRESS_DIR = path.resolve(HERE, '..');
const PIXEL_DIR = path.resolve(PRESS_DIR, '..');
const DESIGN_DIR = path.resolve(PIXEL_DIR, '..');
const ROOT = path.resolve(DESIGN_DIR, '../..');

const S9_STYLE_DIR = path.join(DESIGN_DIR, 'modern/s9/style');
const PRE_PAGE_FILES = [
  'tokens.css', 'shell.css', 'layout.css', 'controls.css',
  'foundation.css', 'navigation.css', 'pickers.css', 'data-display.css',
];
const POST_PAGE_FILES = [
  'home-visual.css', 'overlays.css', 'state-motion.css', 'responsive.css',
  'a11y-and-targets.css', 'feedback.css', 'print.css', 'print-page.css',
];
const PAGE_CSS_DIR = path.join(PRESS_DIR, 's9-pages');
const BASE_CSS_PATH = path.join(PRESS_DIR, 's9-embed-base.css');
const TAIL_CSS_PATH = path.join(PRESS_DIR, 's9-embed-tail.css');
const SHARED_PAGE_SOURCE = path.join(S9_STYLE_DIR, 'page-specific.css');

const read = (file) => fs.readFileSync(file, 'utf8');
const writeIfChanged = (file, content) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (fs.existsSync(file) && read(file) === content) return false;
  fs.writeFileSync(file, content);
  return true;
};

const skipWsAndComments = (css, start) => {
  let i = start;
  const n = css.length;
  while (i < n) {
    if (css.startsWith('/*', i)) {
      const end = css.indexOf('*/', i + 2);
      i = end < 0 ? n : end + 2;
      continue;
    }
    if (/\s/.test(css[i])) {
      i += 1;
      continue;
    }
    break;
  }
  return i;
};

/* 读取注释 / 字符串安全的花括号块，返回结束位置（右括号之后）。 */
const findBlockEnd = (css, openIndex) => {
  let depth = 0;
  let i = openIndex;
  const n = css.length;
  while (i < n) {
    if (css.startsWith('/*', i)) {
      const end = css.indexOf('*/', i + 2);
      i = end < 0 ? n : end + 2;
      continue;
    }
    const ch = css[i];
    if (ch === '"' || ch === "'") {
      const quote = ch;
      i += 1;
      while (i < n) {
        if (css[i] === '\\') {
          i += 2;
          continue;
        }
        if (css[i] === quote) {
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) return i + 1;
    }
    i += 1;
  }
  throw new Error('CSS 花括号不配对');
};

const parseCssRules = (css) => {
  const nodes = [];
  let i = 0;
  const n = css.length;
  const parseList = (start, end) => {
    const out = [];
    let cursor = start;
    while (cursor < end) {
      cursor = skipWsAndComments(css, cursor);
      if (cursor >= end) break;
      if (css[cursor] === '}') {
        cursor += 1;
        continue;
      }
      const preludeStart = cursor;
      while (cursor < end) {
        if (css.startsWith('/*', cursor)) {
          const cEnd = css.indexOf('*/', cursor + 2);
          cursor = cEnd < 0 ? end : cEnd + 2;
          continue;
        }
        const ch = css[cursor];
        if (ch === '"' || ch === "'") {
          const quote = ch;
          cursor += 1;
          while (cursor < end && css[cursor] !== quote) {
            cursor += css[cursor] === '\\' ? 2 : 1;
          }
          cursor += 1;
          continue;
        }
        if (ch === '{' || ch === ';') break;
        cursor += 1;
      }
      const prelude = css.slice(preludeStart, cursor).replace(/\/\*[\s\S]*?\*\//g, '').trim();
      if (cursor >= end) break;
      if (css[cursor] === ';') {
        out.push({ type: 'statement', prelude, raw: css.slice(preludeStart, cursor + 1) });
        cursor += 1;
        continue;
      }
      const blockEnd = findBlockEnd(css, cursor);
      const body = css.slice(cursor + 1, blockEnd - 1);
      const raw = css.slice(preludeStart, blockEnd);
      if (/^@(media|supports|container|layer)\b/.test(prelude)) {
        out.push({ type: 'group', prelude, children: parseList(cursor + 1, blockEnd - 1) });
      } else if (/^@(keyframes|-webkit-keyframes|font-face|property)\b/.test(prelude)) {
        out.push({ type: 'at', prelude, raw });
      } else if (prelude.startsWith('@')) {
        out.push({ type: 'at', prelude, raw });
      } else {
        out.push({ type: 'rule', prelude, body, raw });
      }
      cursor = blockEnd;
    }
    return out;
  };
  nodes.push(...parseList(0, n));
  return nodes;
};

const removeAtRuleBlocks = (css, name) => {
  let out = '';
  let i = 0;
  const n = css.length;
  const marker = `@${name}`;
  while (i < n) {
    if (css.startsWith('/*', i)) {
      const end = css.indexOf('*/', i + 2);
      const stop = end < 0 ? n : end + 2;
      out += css.slice(i, stop);
      i = stop;
      continue;
    }
    if (css.startsWith(marker, i) && /[\s{]/.test(css[i + marker.length] || '')) {
      while (i < n && css[i] !== '{') i += 1;
      i = findBlockEnd(css, i);
      continue;
    }
    out += css[i];
    i += 1;
  }
  return out;
};

const transformS9Css = (name, css) => {
  let out = css;
  if (name === 'tokens.css') out = removeAtRuleBlocks(out, 'font-face');
  out = out.replace(/(^|[\s,{}]):root\b/g, '$1:scope');
  return out.trim();
};

/* 从生成页面的 S9_HTML 中提取页面可能命中的类名 / id / 属性集合。 */
const pageTokens = (html) => {
  const tokens = new Set();
  for (const match of html.matchAll(/class="([^"]*)"/g)) {
    for (const cls of match[1].split(/\s+/)) if (cls) tokens.add(cls);
  }
  for (const match of html.matchAll(/(?<![\w-])id="([^"]+)"/g)) tokens.add(`#${match[1]}`);
  for (const match of html.matchAll(/\b(data-[\w-]+|aria-[\w-]+|role|type|value|href|title)=/g)) {
    tokens.add(`[${match[1]}`);
  }
  return tokens;
};

const selectorTokens = (prelude) => {
  const withoutNot = prelude.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '');
  const noAttrs = withoutNot.replace(/\[[^\]]*\]/g, ' ');
  const classes = new Set([...noAttrs.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((match) => match[1]));
  const ids = new Set([...noAttrs.matchAll(/#([_a-zA-Z][\w-]*)/g)].map((match) => `#${match[1]}`));
  const attrs = new Set([...withoutNot.matchAll(/\[\s*([\w-]+)/g)].map((match) => `[${match[1]}`));
  return { classes, ids, attrs };
};

const loadManifest = () => {
  const sandbox = { window: {} };
  vm.runInNewContext(read(path.join(PRESS_DIR, 'manifest.js')), sandbox);
  return sandbox.window.PRESS.manifest;
};

/* 在沙箱里执行页面文件，取出 PRESS.register 收到的元数据：
   比「在源码里找字符串」可靠（标题含引号 / 转义时也不会误报），且不会真的渲染。 */
const loadPageMeta = (file) => {
  let meta = null;
  const sandbox = { window: {}, PRESS: { register: (value) => { meta = value; } } };
  vm.runInNewContext(read(path.join(PRESS_DIR, 'pages', `${file}.js`)), sandbox);
  if (!meta) throw new Error(`页面 ${file}.js 没有调用 PRESS.register`);
  return meta;
};

const pageHtml = (file) => {
  const source = read(path.join(PRESS_DIR, 'pages', `${file}.js`));
  const match = source.match(/const S9_HTML = ("(?:[^"\\]|\\.)*");/s);
  if (!match) throw new Error(`页面 ${file}.js 缺少 S9_HTML`);
  return JSON.parse(match[1]);
};

const buildEmbedCss = () => {
  const manifest = loadManifest();
  const pageFiles = [...new Set(
    manifest
      .filter((page) => page.file !== 'home' && page.file !== 'spec')
      .map((page) => page.file),
  )].sort();
  const tokensByFile = new Map(pageFiles.map((file) => [file, pageTokens(pageHtml(file))]));

  const sharedNodes = [];
  const byPage = new Map(pageFiles.map((file) => [file, []]));

  const classifyLeaf = (node) => {
    if (node.type === 'at' || node.type === 'statement') return { shared: [node], pages: [] };
    const { classes, ids, attrs } = selectorTokens(node.prelude);
    const hasName = classes.size > 0 || ids.size > 0;
    if (!hasName && !attrs.size) return { shared: [node], pages: [] };
    const matched = pageFiles.filter((file) => {
      const set = tokensByFile.get(file);
      if (hasName) {
        for (const cls of classes) if (set.has(cls)) return true;
        for (const id of ids) if (set.has(id)) return true;
        return false;
      }
      for (const attr of attrs) if (set.has(attr)) return true;
      return false;
    });
    if (!matched.length) return { shared: [], pages: [] };
    if (matched.length >= 2) return { shared: [node], pages: [] };
    return { shared: [], pages: [matched[0]] };
  };

  const splitSelectorList = (prelude) => {
    const parts = [];
    let start = 0;
    let paren = 0;
    let bracket = 0;
    for (let i = 0; i < prelude.length; i++) {
      const ch = prelude[i];
      if (ch === '(') paren += 1;
      else if (ch === ')') paren = Math.max(0, paren - 1);
      else if (ch === '[') bracket += 1;
      else if (ch === ']') bracket = Math.max(0, bracket - 1);
      else if (ch === ',' && paren === 0 && bracket === 0) {
        const part = prelude.slice(start, i).trim();
        if (part) parts.push(part);
        start = i + 1;
      }
    }
    const tail = prelude.slice(start).trim();
    if (tail) parts.push(tail);
    return parts.length ? parts : [prelude];
  };

  const splitNodes = (nodes) => {
    const shared = [];
    const pageParts = new Map();
    const place = (node) => {
      const leaf = classifyLeaf(node);
      shared.push(...leaf.shared);
      for (const file of leaf.pages) {
        const list = pageParts.get(file) || [];
        list.push(node);
        pageParts.set(file, list);
      }
    };
    for (const node of nodes) {
      if (node.type === 'group') {
        const inner = splitNodes(node.children);
        if (inner.shared.length) shared.push({ ...node, children: inner.shared });
        for (const [file, children] of inner.pageParts) {
          const list = pageParts.get(file) || [];
          list.push({ ...node, children });
          pageParts.set(file, list);
        }
        continue;
      }
      if (node.type === 'rule') {
        const branches = splitSelectorList(node.prelude);
        if (branches.length === 1) {
          place(node);
          continue;
        }
        // 逗号选择器列表按分支归属：避免把某页专属分支（如 .s9-gm-*）因同组里有通用分支而整体搬进 base，破坏层叠顺序。
        for (const branch of branches) {
          place({ ...node, prelude: branch, raw: `${branch} {${node.body}}` });
        }
        continue;
      }
      place(node);
    }
    return { shared, pageParts };
  };

  const renderNodes = (nodes) => nodes.map((node) => {
    if (node.type === 'group') return `${node.prelude} {\n${renderNodes(node.children)}\n}`;
    return node.raw.trim();
  }).join('\n\n');

  const pageSpecific = parseCssRules(read(SHARED_PAGE_SOURCE));
  const split = splitNodes(pageSpecific);
  for (const [file, nodes] of split.pageParts) {
    const list = byPage.get(file) || [];
    list.push(...nodes);
    byPage.set(file, list);
  }
  // 保持源码顺序：跨页共享节点按原顺序集中写入 base，页面节点按原顺序写入各自文件。

  const header = '/* 由 docs/design/pixel/press/tools/press.mjs 生成，请勿手改。\n'
    + '   来源：docs/design/modern/s9/style/*.css（tokens 去掉 @font-face，:root 改为 :scope）\n'
    + '   与 page-specific.css 中的跨页共享规则；皮肤覆盖见 s9-embed.css。 */';
  const renderFile = (name, css) => `/* ${name} */\n${transformS9Css(name, css)}`;
  const pre = PRE_PAGE_FILES.map((name) => renderFile(name, read(path.join(S9_STYLE_DIR, name))));
  const post = POST_PAGE_FILES.map((name) => renderFile(name, read(path.join(S9_STYLE_DIR, name))));
  const base = `${header}\n@scope (.pp-s9-embed) {\n${pre.join('\n\n')}\n\n`
    + `/* page-specific.css（跨页共享） */\n${renderNodes(split.shared)}\n}\n`;
  const tail = `/* 由 docs/design/pixel/press/tools/press.mjs 生成，请勿手改。\n`
    + `   来源：docs/design/modern/s9/style/ 中的页面通用与响应式样式（在逐页规则之后加载，保持与 S9 源相同的层叠顺序）。 */\n`
    + `@scope (.pp-s9-embed) {\n${post.join('\n\n')}\n}\n`;

  const pages = new Map();
  for (const file of pageFiles) {
    const body = renderNodes(byPage.get(file));
    const pageCss = `/* 由 docs/design/pixel/press/tools/press.mjs 生成，请勿手改。\n`
      + `   来源：docs/design/modern/s9/style/page-specific.css（页面 ${file} 专属规则）。 */\n`
      + `@scope (.pp-s9-embed) {\n${body}${body ? '\n' : ''}}\n`;
    pages.set(file, pageCss);
  }
  return { base, tail, pages };
};

const build = () => {
  const { base, tail, pages } = buildEmbedCss();
  const changed = [];
  if (writeIfChanged(BASE_CSS_PATH, base)) changed.push(path.relative(ROOT, BASE_CSS_PATH));
  if (writeIfChanged(TAIL_CSS_PATH, tail)) changed.push(path.relative(ROOT, TAIL_CSS_PATH));
  fs.mkdirSync(PAGE_CSS_DIR, { recursive: true });
  const expected = new Set();
  for (const [file, css] of pages) {
    const target = path.join(PAGE_CSS_DIR, `${file}.css`);
    expected.add(path.basename(target));
    if (writeIfChanged(target, css)) changed.push(path.relative(ROOT, target));
  }
  for (const name of fs.readdirSync(PAGE_CSS_DIR)) {
    if (name.endsWith('.css') && !expected.has(name)) {
      fs.rmSync(path.join(PAGE_CSS_DIR, name));
      changed.push(`removed ${path.relative(ROOT, path.join(PAGE_CSS_DIR, name))}`);
    }
  }
  console.log(changed.length
    ? `已生成 / 更新 ${changed.length} 个文件：\n${changed.slice(0, 12).join('\n')}${changed.length > 12 ? '\n…' : ''}`
    : '生成物已是最新。');
};

const failures = [];
const expect = (condition, message) => {
  if (!condition) failures.push(message);
};

const check = () => {
  const manifest = loadManifest();
  expect(manifest.length > 0, 'manifest 为空');
  expect(new Set(manifest.map((page) => page.path)).size === manifest.length, 'manifest 存在重复 path');

  const docsDir = PIXEL_DIR;
  const readme = read(path.join(DESIGN_DIR, '../README.md'));
  const productPages = manifest.filter((page) => !page.master && page.path !== '/_spec');
  const redesignPages = productPages.filter((page) => page.file !== 'home');

  for (const page of manifest) {
    const pageFile = path.join(PRESS_DIR, 'pages', `${page.file}.js`);
    expect(fs.existsSync(pageFile), `缺少页面文件：${path.relative(ROOT, pageFile)}`);
    if (!fs.existsSync(pageFile)) continue;
    if (page.file === 'home' || page.file === 'spec') continue;
    const meta = loadPageMeta(page.file);
    for (const key of ['path', 'title', 'signature']) {
      expect(meta[key] === page[key],
        `${page.file}.js 的 ${key} 与 manifest 不一致（${JSON.stringify(meta[key])} vs ${JSON.stringify(page[key])}）`);
    }
  }
  expect(redesignPages.length > 0, '没有可校验的非首页产品页');
  for (const page of redesignPages) {
    const docName = `pixel-${page.file}-page-redesign.md`;
    const docFile = path.join(docsDir, docName);
    expect(fs.existsSync(docFile), `缺少逐页文档：docs/design/pixel/${docName}`);
    expect(readme.includes(`design/pixel/${docName}`), `docs/README.md 未链接 docs/design/pixel/${docName}`);
    if (fs.existsSync(docFile)) {
      const doc = read(docFile);
      expect(doc.includes(`press/pages/${page.file}.js`), `${docName} 未引用对应页面文件`);
      expect(doc.includes(page.path), `${docName} 未记录路由 ${page.path}`);
    }
  }

  const { base, tail, pages } = buildEmbedCss();
  expect(fs.existsSync(BASE_CSS_PATH) && read(BASE_CSS_PATH) === base,
    's9-embed-base.css 不是最新生成物，运行 node docs/design/pixel/press/tools/press.mjs');
  expect(fs.existsSync(TAIL_CSS_PATH) && read(TAIL_CSS_PATH) === tail,
    's9-embed-tail.css 不是最新生成物，运行 node docs/design/pixel/press/tools/press.mjs');
  const actualPageCss = fs.existsSync(PAGE_CSS_DIR)
    ? fs.readdirSync(PAGE_CSS_DIR).filter((name) => name.endsWith('.css')).map((name) => name.replace(/\.css$/, '')).sort()
    : [];
  const expectedPages = [...pages.keys()].sort();
  expect(JSON.stringify(actualPageCss) === JSON.stringify(expectedPages),
    's9-pages/ 文件集合与 manifest 不一致，运行生成工具');
  for (const [file, css] of pages) {
    const target = path.join(PAGE_CSS_DIR, `${file}.css`);
    expect(fs.existsSync(target) && read(target) === css, `s9-pages/${file}.css 不是最新生成物`);
  }

  const schemeSource = read(path.join(DESIGN_DIR, 'color-schemes.js'));
  const schemeSandbox = { window: {} };
  vm.runInNewContext(schemeSource, schemeSandbox);
  const schemes = schemeSandbox.window.HAM_DESIGN_SCHEMES || [];
  const schemeIds = schemes.map(([id]) => id);
  const rustSource = read(path.join(ROOT, 'crates/core/src/color_scheme.rs'));
  const schemable = rustSource.slice(rustSource.indexOf('pub const SCHEMES'), rustSource.indexOf('pub fn find'));
  const rustIds = [...schemable.matchAll(/id:\s*"([^"]+)"/g)].map((match) => match[1]);
  expect(JSON.stringify(schemeIds) === JSON.stringify(rustIds),
    `配色清单与 crates/core/src/color_scheme.rs 不一致：${schemeIds.join(',')} vs ${rustIds.join(',')}`);
  const zhShell = JSON.parse(read(path.join(ROOT, 'data/i18n/zh/shell.json')));
  for (const [id, label] of schemes) {
    expect(zhShell[`shell.scheme-${id}`] === label,
      `配色标签不一致：${id} = ${label}，词典为 ${zhShell[`shell.scheme-${id}`]}`);
  }
  const pixelSchemes = read(path.join(PRESS_DIR, 'schemes.css'));
  const s9Schemes = read(path.join(S9_STYLE_DIR, 'schemes.css'));
  // 引号 / 空白 / 属性顺序都不作要求：只认「某个主题 + 某套方案」的属性选择器同时出现。
  const hasSchemeBlock = (css, theme, id) => {
    const q = `["']?`;
    const themeRe = `\\[\\s*data-theme\\s*=\\s*${q}${theme}${q}\\s*\\]`;
    const schemeRe = `\\[\\s*data-scheme\\s*=\\s*${q}${id}${q}\\s*\\]`;
    return new RegExp(`${themeRe}\\s*${schemeRe}|${schemeRe}\\s*${themeRe}`).test(css);
  };
  for (const id of schemeIds.filter((id) => id !== 'classic')) {
    expect(hasSchemeBlock(pixelSchemes, 'day', id), `pixel/press/schemes.css 缺少 ${id} 日间方案`);
    expect(hasSchemeBlock(pixelSchemes, 'night', id), `pixel/press/schemes.css 缺少 ${id} 夜间方案`);
    expect(hasSchemeBlock(s9Schemes, 'light', id), `modern/s9/style/schemes.css 缺少 ${id} 浅色方案`);
    expect(hasSchemeBlock(s9Schemes, 'dark', id), `modern/s9/style/schemes.css 缺少 ${id} 深色方案`);
  }

  for (const ref of ['../color-schemes.js', '../rail-sync.js']) {
    expect(read(path.join(PIXEL_DIR, 'pixel-press.html')).includes(ref), `pixel-press.html 未加载 ${ref}`);
    expect(read(path.join(DESIGN_DIR, 'modern/s9-console-design.html')).includes(ref), `s9-console-design.html 未加载 ${ref}`);
  }

  if (failures.length) {
    console.error(`check 失败（${failures.length} 项）：`);
    for (const failure of failures) console.error(`- ${failure}`);
    process.exit(1);
  }
  console.log(`check 通过：${manifest.length} 条清单 / ${redesignPages.length} 份逐页文档 / ${schemeIds.length} 套配色 / ${pages.size} 份页面样式一致。`);
};

/* 参照样式：不做任何拆分，S9 源文件按原顺序整份放进同一个 @scope。
   只给 parity.mjs 当「对照组」用，逐页计算样式必须与「base → 逐页 → tail」拆分结果一致。 */
const reference = (outFile) => {
  if (!outFile) {
    console.error('用法：press.mjs reference <输出文件>');
    process.exit(2);
  }
  const render = (name) => `/* ${name} */\n${transformS9Css(name, read(path.join(S9_STYLE_DIR, name)))}`;
  const all = [...PRE_PAGE_FILES, 'page-specific.css', ...POST_PAGE_FILES];
  fs.writeFileSync(outFile, `@scope (.pp-s9-embed) {\n${all.map(render).join('\n\n')}\n}\n`);
  console.log(`已写入参照样式：${outFile}`);
};

const command = process.argv[2] || 'build';
if (command === 'build') build();
else if (command === 'check') check();
else if (command === 'reference') reference(process.argv[3]);
else {
  console.error(`未知命令：${command}（可用 build / check / reference）`);
  process.exit(2);
}
