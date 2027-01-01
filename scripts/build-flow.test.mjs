// 所有会写入或清理目录的测试都在临时工作区，Cargo、Trunk 和编译产物使用替身。
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";

function fixture(t) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "ham build ")));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const path of ["Makefile.toml", "make", "scripts"]) {
    cpSync(path, join(root, path), { recursive: true });
  }
  const write = (path, text) => {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), text, { mode: 0o755 });
  };
  write("Cargo.toml", '[workspace]\nmembers = [\n  "crates/apt",\n]\n');
  for (const name of ["app", "apt", "apt-worker", "afsk1200-worker"]) {
    write(`crates/${name}/Cargo.toml`, `[package]\nname = "ham-web-${name}"\n`);
  }
  write("bin/cargo", `#!/bin/sh
echo "$*" >>"$TRACE"
exit "\${FAKE_CARGO_EXIT:-0}"
`);
  const run = (cmd, args, extra = {}, ok = true) => {
    const env = { PATH: `${root}/bin:${process.env.PATH}`, HOME: process.env.HOME,
      TRACE: join(root, "trace"), ...extra };
    const result = spawnSync(cmd, args, { cwd: root, env, encoding: "utf8", timeout: 20000 });
    if (result.error) throw result.error;
    assert.equal(result.status === 0, ok, result.stdout + result.stderr);
    return result.stdout + result.stderr;
  };
  const trace = () => readFileSync(join(root, "trace"), "utf8").trim().split("\n");
  return { root, write, run, trace };
}

const testLibs = ["core", "nec", "dsp", "wav", "apt"];
const testPackages = [...testLibs, "tools", "server", "app"];

function rustArtifacts(root, write) {
  for (const name of testPackages) {
    const manifest = `crates/${name}/Cargo.toml`;
    write(manifest, `[package]\nname = "ham-web-${name}"\n`);
    write(`artifacts/ham-web-${name}`, JSON.stringify({
      reason: "compiler-artifact", manifest_path: join(root, manifest),
      executable: join(root, "bin/unit"), profile: { test: true },
    }) + "\n");
  }
  // Cargo 只返回本次 -p 选中的产物，不能让一次调用补齐另一组的缺包。
  return `for arg do
    case "$arg" in ham-web-*) cat "artifacts/$arg" || exit 3 ;; esac
  done`;
}

test("原生测试并行与串行按相同特性分组，各包只跑一次，保留库文档测试和全部解码器", (t) => {
  const { root, write, run, trace } = fixture(t);
  write("bin/cargo", `#!/bin/sh
echo "$*" >>"$TRACE"
case "$*" in
  *--no-run*) ${rustArtifacts(root, write)} ;;
  *--tests*) for arg do case "$arg" in ham-web-*) CARGO_PKG_NAME="$arg" bin/unit || exit 5 ;; esac; done ;;
esac
`);
  write("bin/unit", `#!/bin/sh\necho "$CARGO_PKG_NAME" >>"$TRACE.units"\n`);
  const names = (step) => [...step.matchAll(/-p ham-web-(\S+)/g)].map((m) => m[1]);
  for (const TEST_JOBS of ["1", "2"]) {
    write("trace", "");
    write("trace.units", "");
    run("sh", ["scripts/quality-rust.sh", "check"], { TEST_JOBS });
    const steps = trace();
    assert.equal(steps.length, 7);
    const tests = steps.filter((step) => step.includes("--tests"));
    const [native, wasm] = steps.filter((step) => step.startsWith("clippy "));
    const docs = steps.at(-1);
    assert.deepEqual(tests.map(names), [testLibs, ["tools"], ["server"], ["app"]]);
    assert.deepEqual(steps, TEST_JOBS === "1"
      ? [native, wasm, ...tests, docs] : [...tests, native, wasm, docs]);
    for (const step of tests) assert.equal(step.includes("--no-run"), TEST_JOBS !== "1");
    const units = readFileSync(join(root, "trace.units"), "utf8").trim().split("\n");
    assert.deepEqual(units.sort(), testPackages.map((name) => `ham-web-${name}`).sort());
    assert.match(docs, /--doc /);
    assert.deepEqual(names(docs), testLibs);
    assert.deepEqual(names(native), [...testLibs, "tools", "server"]);
    assert.match(wasm, /--target wasm32-unknown-unknown/);
    assert.deepEqual(names(wasm).sort(), ["afsk1200-worker", "app", "apt-worker"]);
    for (const step of [native, wasm]) assert.match(step, /-D warnings$/);
  }
});

test("原生测试的后续分组、文档测试成功不能掩盖编译、串行执行或 Clippy 失败", (t) => {
  const { root, write, run, trace } = fixture(t);
  write("bin/cargo", `#!/bin/sh
echo "$*" >>"$TRACE"
case "$*" in *"$FAIL"*) exit 3 ;; esac
case "$*" in *--no-run*) ${rustArtifacts(root, write)} ;; esac
`);
  write("bin/unit", '#!/bin/sh\necho unit >>"$TRACE"\n');
  run("sh", ["scripts/quality-rust.sh", "test"], { FAIL: "ham-web-server" }, false);
  assert.equal(trace().length, 3);
  assert.match(trace().at(-1), /--no-run .*ham-web-server/);
  for (const FAIL of ["--tests -p ham-web-server", "--doc", "--target wasm32"]) {
    write("trace", "");
    run("sh", ["scripts/quality-rust.sh", "check"], { TEST_JOBS: "1", FAIL }, false);
    assert.ok(trace().some((step) => step.includes(FAIL)));
    assert.match(trace().at(-1), /--doc /);
  }
});

test("并发门禁保留全部分支，任一失败都必须阻断发布，成功时只打一次语言包", (t) => {
  const { root, write, run, trace } = fixture(t);
  // 沿用真正的 cargo-make 调度器，替换叶子任务，避免递归启动本测试。
  write("Makefile.toml", readFileSync("Makefile.toml", "utf8") + "\n" +
    ["fmt-check", "fast-fmt", "fast-guards", "clippy", "test-rust", "test-cache", "test-flow", "release-i18n", "static-checks",
      "trunk-build", "postbuild", "size-check"].map((name) => `
[tasks.${name}]
clear = true
command = "sh"
args = ["leaf.sh", "${name}"]
`).join(""));
  write("leaf.sh", `echo "$1" >>"$TRACE"
test "$1" != "$FAIL"
`);
  // check-rust 由真实调度器在编译完毕后启动 Clippy、文档测试和原生程序。
  write("bin/unit", `#!/bin/sh
if [ "$CARGO_PKG_NAME" = ham-web-core ]; then test "$FAIL" != test-rust; fi
`);
  write("bin/cargo", `#!/bin/sh
case "$*" in
  *--no-run*)
    case "$*" in *ham-web-core*) echo test-rust >>"$TRACE" ;; esac
    ${rustArtifacts(root, write)}
    ;;
  *--doc*) sh leaf.sh doc ;;
  *) exit 4 ;;
esac
`);
  const make = (fail, task = "ci") => {
    write("trace", "");
    const output = run("cargo-make", ["make", "--disable-check-for-updates", "--time-summary",
      "--makefile", join(root, "Makefile.toml"), task], { FAIL: fail, HAM_BENCH: "1" }, !fail);
    return { steps: trace(), output };
  };
  const { steps, output } = make("");
  assert.equal(steps[0], "release-i18n", output);
  assert.deepEqual(steps.slice(1, -3).sort(), [
    "clippy", "test-rust", "doc", "test-cache", "test-flow", "static-checks", "fmt-check",
  ].sort(), output);
  assert.ok(steps.indexOf("test-rust") < steps.indexOf("clippy"));
  assert.ok(steps.indexOf("clippy") < steps.indexOf("doc"));
  assert.deepEqual(steps.slice(-3), ["trunk-build", "postbuild", "size-check"]);
  assert.match(output, /INFO - check-rust:\s+[\d.]+%/, output);
  assert.deepEqual(make("", "test").steps.sort(), ["test-cache", "test-flow", "test-rust"]);
  assert.deepEqual(make("", "check-fast").steps.sort(), ["fast-fmt", "fast-guards"]);
  for (const name of ["test-rust", "test-cache", "test-flow", "static-checks", "fmt-check", "clippy", "doc"]) {
    const failed = make(name);
    assert.ok(failed.steps.includes(name), failed.output);
    assert.ok(!failed.steps.includes("trunk-build"), failed.output);
  }
});

test("快速格式检查沿用 Cargo 的全量入口，任一分组失败都不放行", (t) => {
  const { root, write, run, trace } = fixture(t);
  const files = ["app/src/main.rs", "core/src/lib.rs", "app/build.rs", "apt/examples/a b.rs"];
  write("bin/cargo", `#!/bin/sh
test "$*" = "fmt --all --check" || exit 9
exec "$RUSTFMT" --edition 2024 --check ${files.map((file) => `"$PWD/crates/${file}"`).join(" ")}
`);
  write("bin/rustfmt", `#!/bin/sh
test "$1 $2 $3" = "--edition 2024 --check" || exit 8
shift 3
status=0
for file do
  echo "$file" >>"$TRACE"
  if [ "$file" = "$FAIL" ]; then status=1; fi
done
exit "$status"
`);
  const paths = files.map((file) => join(root, "crates", file)).sort();
  for (const fail of ["", ...paths]) {
    write("trace", "");
    run("sh", ["scripts/fast-fmt.sh"], { FAIL: fail }, !fail);
    assert.deepEqual(trace().sort(), paths);
  }
});

test("计时按轮次取中位数；冷测仅清临时目录，遇错停止且不能选择清理任务", (t) => {
  const { root, write, run, trace } = fixture(t);
  write("bin/cargo", `#!/bin/sh
echo "$CARGO_TARGET_DIR" >>"$TRACE"
case $(wc -l <"$TRACE" | tr -d ' ') in 1) s=9 ;; 2) s=1 ;; *) s=3 ;; esac
echo "[cargo-make] INFO - test: 95% $s.00 seconds"
exit "\${FAKE_CARGO_EXIT:-0}"
`);
  const bench = ["scripts/build-bench.mjs"];
  const env = { CARGO_TARGET_DIR: root, BENCH_CACHE: "cold", BENCH_TASK: "check-core" };
  assert.match(run("node", bench, env), /test 中位数 3.00s/);
  assert.equal(new Set(trace()).size, 3);
  assert.ok(trace().every((path) => path !== root && !existsSync(path)));
  run("node", bench, { ...env, FAKE_CARGO_EXIT: "7" }, false);
  assert.equal(trace().length, 4);
  assert.ok(!existsSync(trace()[3]));
  run("node", bench, { BENCH_TASK: "clean" }, false);
  run("node", bench, { BENCH_RUNS: "00" }, false);
  assert.equal(trace().length, 4);
});

test("发布缓存对照检查路径和字节，缺件、多件或等长损坏都要失败", (t) => {
  const { root, write, run, trace } = fixture(t);
  write("bin/cargo", `#!/bin/sh
set -eu
echo "$HAM_WORKER_CACHE$HAM_WASM_OPT_CACHE$HAM_PRECOMPRESS_CACHE" >>"$TRACE"
mkdir -p "$DIST_DIR/apt-worker"
cd "$DIST_DIR"
printf a >index.html
printf b >sw.js
printf c >apt-worker/glue.js
if [ "$HAM_WORKER_CACHE" = 0 ]; then
  case "$FAULT" in
    missing) rm apt-worker/glue.js ;;
    extra) printf d >extra.js ;;
    changed) printf d >apt-worker/glue.js ;;
  esac
fi
`);
  for (const FAULT of ["", "missing", "extra", "changed"]) {
    write("trace", "");
    const log = run("node", ["scripts/verify-release-cache.mjs"], {
      DIST_DIR: join(root, `dist ${FAULT}`), FAULT,
    }, !FAULT);
    assert.deepEqual(trace(), ["111", "111", "000"]);
    if (FAULT) assert.match(log, FAULT === "extra" ? /extra\.js/ : /apt-worker\/glue\.js/);
    else assert.match(log, /3 个文件路径和内容一致/);
  }
});

test("原生测试串并行录音和上游源码均以仓库根为基准，独立覆盖优先，空值走默认", (t) => {
  const { root, write, run, trace } = fixture(t);
  write("bin/cargo", `#!/bin/sh
case "$*" in
  *--no-run*) ${rustArtifacts(root, write)} ;;
  *--tests*) bin/unit ;;
  *) exit 4 ;;
esac
`);
  write("bin/unit", `#!/bin/sh
echo "$REAL_RECORDINGS_DIR|$MFSK_REAL_DIR|$THOR_REAL_DIR|$FLDIGI_SRC" >>"$TRACE"
if [ "$TEST_JOBS" = 1 ]; then test "$RUST_TEST_THREADS" = 1; fi
`);
  const recordings = "tmp/real-recordings";
  const src = "tmp/fldigi-src";
  for (const [env, expected] of [
    [{}, [recordings, recordings, recordings, src]],
    [{ REAL_RECORDINGS_DIR: "", MFSK_REAL_DIR: "", THOR_REAL_DIR: "", FLDIGI_SRC: "" },
      [recordings, recordings, recordings, src]],
    [{ REAL_RECORDINGS_DIR: "samples/shared", MFSK_REAL_DIR: "/mfsk", FLDIGI_SRC: "my src" },
      ["samples/shared", "/mfsk", "samples/shared", "my src"]],
    [{ REAL_RECORDINGS_DIR: "/shared", MFSK_REAL_DIR: "my mfsk", THOR_REAL_DIR: "data/../thor", FLDIGI_SRC: "/src" },
      ["/shared", "my mfsk", "thor", "/src"]],
  ]) {
    write("trace", "");
    for (const TEST_JOBS of ["1", ""]) {
      run("sh", ["-c", "cd crates/apt && exec node ../../scripts/run-tests.mjs -p ham-web-apt"], { ...env, TEST_JOBS });
    }
    const paths = expected.map((path) => resolve(root, path)).join("|");
    assert.deepEqual(trace(), [paths, paths]);
  }
});

test("原生测试按清单执行每个程序，缺包、越组和程序失败均不放行", (t) => {
  const { root, write, run, trace } = fixture(t);
  const artifact = (name) => JSON.stringify({
    reason: "compiler-artifact", manifest_path: join(root, "crates/apt/Cargo.toml"),
    executable: join(root, `out/${name}`), profile: { test: true },
  });
  write("bin/cargo", `#!/bin/sh
echo "$*" >>"$TRACE"
case "$*" in *--doc*) exit "\${FAIL_DOC:-0}" ;; esac
case "$*" in *ham-web-app*) test "$WRONG" = 1 || exit 0 ;; esac
echo '${artifact("unit")}'
echo '${artifact("unit")}'
echo '${artifact("integration")}'
`);
  for (const name of ["unit", "integration"]) {
    write(`out/${name}`, `#!/bin/sh
test "$PWD" = "$CARGO_MANIFEST_DIR" && test "$MFSK_REAL_DIR" = /real || exit 2
echo "${name}" >>"$TRACE"
exit "\${FAIL:-0}"
`);
  }
  const args = ["scripts/run-tests.mjs", "-p", "ham-web-apt"];
  run("node", [...args, "-p", "ham-web-apt"], { MFSK_REAL_DIR: "/real" });
  assert.match(trace()[0], /^test --no-run --tests /);
  assert.equal(trace()[0].match(/ham-web-apt/g).length, 1);
  assert.deepEqual(trace().slice(1), ["unit", "integration"]);
  run("node", args, { MFSK_REAL_DIR: "/real", FAIL: "1" }, false);
  assert.deepEqual(trace().slice(-2), ["unit", "integration"]);
  const withApp = [...args, "-p", "ham-web-app"];
  write("trace", "");
  assert.match(run("node", withApp, {}, false), /未找到 ham-web-app/);
  assert.match(run("node", withApp, { WRONG: "1" }, false), /清单外的测试包：ham-web-apt/);
  assert.match(run("node", args, { TEST_JOBS: "00" }, false), /TEST_JOBS 必须是正整数/);
  assert.match(run("node", args, { RUST_TEST_THREADS: "0" }, false), /RUST_TEST_THREADS 必须是正整数/);
  assert.match(run("node", ["scripts/run-tests.mjs"], {}, false), /原生测试缺少包清单/);
  assert.equal(trace().length, 4);
  assert.ok(trace().every((step) => step.includes("--no-run")));
  write("trace", "");
  const failed = run("node", [...args, "--doc", "-p", "ham-web-apt"], { MFSK_REAL_DIR: "/real", FAIL_DOC: "2" }, false);
  assert.match(failed, /文档测试/);
  assert.doesNotMatch(trace()[0], /--doc/);
  assert.deepEqual(trace().slice(1).sort(), ["integration", "test --quiet --doc -p ham-web-apt", "unit"]);
});

test("长录音测试优先，同包串行且每个程序只跑一次，失败仍传给门禁", (t) => {
  const { root, write, run, trace } = fixture(t);
  const manifest = "crates/thor/Cargo.toml";
  write(manifest, '[package]\nname = "ham-web-thor"\n');
  const programs = ["unit", "roundtrip", "upstream_xcheck", "real_recordings"];
  const events = programs.map((name) => {
    write(`out/${name}`, `#!/bin/sh\necho ${name} >>"$TRACE"\ntest ${name} != "$FAIL"\n`);
    return JSON.stringify({
      reason: "compiler-artifact", manifest_path: join(root, manifest), target: { name, kind: ["test"] },
      executable: join(root, `out/${name}`), profile: { test: true },
    });
  });
  write("bin/cargo", `#!/bin/sh\ncat <<'JSON'\n${events.join("\n")}\nJSON\n`);
  const args = ["scripts/run-tests.mjs", "-p", "ham-web-thor"];
  const order = ["roundtrip", "real_recordings", "unit", "upstream_xcheck"];
  run("node", args, { TEST_JOBS: "4" });
  assert.deepEqual(trace(), order);
  run("node", args, { TEST_JOBS: "2", FAIL: "roundtrip" }, false);
  assert.deepEqual(trace().slice(order.length), order);
});

test("原生测试程序数与 libtest 共用核预算，长录音优先，显式线程数压缩并行路数", (t) => {
  const { root, write, run, trace } = fixture(t);
  const names = ["apt", "core", "thor", "mfsk", "rtty", "olivia"];
  const events = names.flatMap((name) => ["unit", "roundtrip"].map((target) => JSON.stringify({
    reason: "compiler-artifact", manifest_path: join(root, `crates/${name}/Cargo.toml`),
    executable: join(root, `out/${name}-${target}`), profile: { test: true }, target: { name: target, kind: ["test"] },
  })));
  write("bin/cargo", `#!/bin/sh\ncat <<'JSON'\n${events.join("\n")}\nJSON\n`);
  // 程序统一在下一轮事件循环结束；不用延时和墙钟猜测两个程序是否真的重叠。
  write("cpu.cjs", `
const active = new Set();
let used = 0;
require("node:os").availableParallelism = () => Number(process.env.CORES);
require("node:child_process").execFile = (program, args, { env }, done) => {
  const name = env.CARGO_PKG_NAME;
  const threads = Number(env.RUST_TEST_THREADS);
  if (active.has(name)) throw new Error("同包并发：" + name);
  active.add(name);
  used += threads;
  require("node:fs").appendFileSync(env.TRACE, JSON.stringify({ name, threads, used, jobs: active.size }) + "\\n");
  setImmediate(() => {
    active.delete(name);
    used -= threads;
    done(null, { stdout: "ok" });
  });
};
require("node:module").syncBuiltinESMExports();
`);
  const args = ["--require", "./cpu.cjs", "scripts/run-tests.mjs",
    ...names.flatMap((name) => ["-p", `ham-web-${name}`])];
  for (const [cores, jobs, threads, peak, total] of [
    [8, "", "", 4, 8], [8, "6", "3", 2, 6], [8, "2", "1", 2, 2],
    [3, "8", "", 3, 3], [2, "6", "8", 1, 2], [1, "", "", 1, 1], [32, "", "", 6, 24],
  ]) {
    write("trace", "");
    run("node", args, { CORES: String(cores), TEST_JOBS: jobs, RUST_TEST_THREADS: threads });
    const entries = trace().map((line) => JSON.parse(line));
    assert.equal(entries.length, events.length);
    assert.equal(Math.max(...entries.map((e) => e.jobs)), peak);
    assert.equal(Math.max(...entries.map((e) => e.used)), total);
    assert.ok(entries.every((e) => e.threads >= 1 && e.threads <= Math.min(cores, Number(threads) || 4)));
    if (threads) assert.ok(entries.every((e) => e.threads === Math.min(Number(threads), cores)));
    if (cores === 8 && !jobs) {
      assert.deepEqual(entries.slice(0, 2).map((e) => [e.name, e.threads]), [["ham-web-mfsk", 3], ["ham-web-thor", 3]]);
    }
  }
});

test("构建模式：人工、Grok、CodeBuddy、CI 及显式覆盖", (t) => {
  const { root, write, run } = fixture(t);
  write("probe.toml", `extend = "make/environment.toml"
[config]
skip_core_tasks = true
skip_crate_env_info = true
default_to_workspace = false
[tasks.probe]
command = "sh"
args = ["-c", 'echo "$HAM_MODE|$CARGO_TARGET_DIR|$CARGO_INCREMENTAL|$DEV_TARGET_DIR|$DEV_DIST_DIR|$DIST_DIR|$E2E_PORT"']
`);
  const probe = (env, ok = true) => {
    const output = run("cargo-make", [
      "make", "--disable-check-for-updates", "--no-color", "--makefile", "probe.toml", "probe",
    ], env, ok);
    return output.match(/^(?:human|ci|agent)\|.*$/m)?.[0] ?? output;
  };
  const normal = `|||${root}/target/dev|${root}/target/dev-dist|${root}/dist|`;
  const agent = `${root}/target/agent`;
  const outputs = `${root}/target/agent-dist|${agent}/release-dist`;
  assert.equal(probe({}), "human" + normal);
  assert.equal(probe({ CI: "true", CURSOR_AGENT: "1" }), "ci" + normal);
  assert.equal(probe({ CURSOR_AGENT: "1" }), `agent|${agent}||${agent}|${outputs}|4273`);
  assert.equal(probe({ CODEBUDDY_SAFE_DELETE_SANDBOX: "1" }), `agent|${agent}|0|${agent}|${outputs}|4273`);
  assert.equal(probe({ CODEBUDDY_SAFE_DELETE_ENABLED: "1" }), `agent|${agent}|0|${agent}|${outputs}|4273`);
  assert.equal(probe({ CODEBUDDY_SESSION_ID: "session-1" }), `agent|${agent}||${agent}|${outputs}|4273`);
  assert.equal(
    probe({ CODEBUDDY_SESSION_ID: "session-1", CODEBUDDY_SAFE_DELETE_ENABLED: "1" }),
    `agent|${agent}|0|${agent}|${outputs}|4273`,
  );
  assert.equal(probe({ CURSOR_AGENT: "1", HAM_BUILD_MODE: "human" }), "human" + normal);
  assert.equal(probe({
    HAM_BUILD_MODE: "agent", CARGO_TARGET_DIR: "build", CARGO_INCREMENTAL: "1",
    DEV_TARGET_DIR: "dev cache", E2E_PORT: "5000", CODEBUDDY_SAFE_DELETE_SANDBOX: "1",
  }), `agent|build|1|dev cache|${outputs}|5000`);
  assert.match(probe({ HAM_BUILD_MODE: "typo" }, false), /HAM_BUILD_MODE/);
});

test("全量守卫只构建一次并在失败时仍收齐 11 项；快速检查先生成词典", (t) => {
  const { root, write, run, trace } = fixture(t);
  const binary = join(root, "custom dir/tool");
  write("bin/cargo", `#!/bin/sh
echo "$*" >>"$TRACE"
echo '{"reason":"build-script-executed"}'
echo '{"reason":"compiler-artifact","target":{"name":"ham-web-tools","kind":["bin"]},"executable":"${binary}"}'
`);
  write("custom dir/tool", `#!/bin/sh
echo "$*" >>"$TRACE"
if [ "$1" = check-ui ]; then echo "模拟界面检查失败" >&2; exit 9; fi
`);
  write("docs/design/pixel/press/tools/press.mjs", `
import { appendFileSync } from 'node:fs';
appendFileSync(process.env.TRACE, 'press ' + process.argv[2] + '\\n');
`);
  const output = run("node", ["scripts/guards.mjs", "all"], {}, false);
  assert.match(output, /模拟界面检查失败/);
  assert.match(output, /✓ data-staleness/);
  assert.match(trace()[0], /^build .*--message-format=json/);
  assert.deepEqual(trace().slice(1).sort(), [
    "check-i18n", "knowledge-i18n-check", "check-explanations", "check-e2e", "check-ui",
    "check-structure", "check-readme", "pixel-check", "press check", "check-data-sync",
    "check-data-staleness --warn-only",
  ].sort());
  run("node", ["scripts/guards.mjs", "fast"], {}, false);
  assert.equal(trace()[13], "i18n-pack");
  assert.deepEqual(trace().slice(14).sort(), [
    "check-ui", "check-structure", "check-i18n", "knowledge-i18n-check", "check-readme", "press check",
    "pixel-check", "check-data-sync",
  ].sort());
});

test("按差异检查包含暂存、未暂存、未跟踪和改名前路径；未知变更不能缩小门禁", (t) => {
  const { write, run, trace } = fixture(t);
  write("bin/git", `#!/bin/sh
case "$*" in
  diff*--no-renames*--cached*) path=$STAGED ;;
  diff*--no-renames*) path=$MODIFIED ;;
  ls-files*--others*--exclude-standard*) path=$UNTRACKED ;;
  *) exit 1 ;;
esac
[ "$path" != fail ] || exit 1
if [ "$path" = rename ]; then printf '%s\\0' crates/app/src/old.rs docs/new.md; exit; fi
printf '%s\\0' "$path"
`);
  const check = (env, expected, ok = true) => {
    write("trace", "");
    run("node", ["scripts/check-changed.mjs"], env, ok);
    assert.deepEqual(trace().map((s) => s.split(" ").at(-1)), expected);
  };
  check({}, ["check-fast"]);
  check({ MODIFIED: "crates/app/style/path with spaces.css" }, ["check-fast"]);
  check({ STAGED: "crates/core/src/lib.rs" }, ["check-fast", "check-core", "check-dependents"]);
  check({ STAGED: "crates/core/tests/exam_flow.rs" }, ["check-fast", "check-core"]);
  // 测试会读这些文件，不能当成普通文档或样式放过。
  check({ MODIFIED: "docs/reference/storage.md" }, ["check-fast", "check-core"]);
  check({ MODIFIED: "data/i18n/en/knowledge.json" }, ["check-fast", "check-app"]);
  check({ MODIFIED: "crates/app/style/modern/kit/a.css" }, ["check-fast", "check-app"]);
  check({ MODIFIED: "data/knowledge-i18n/en/a.json" }, ["check-fast"]);
  check({ MODIFIED: "data/i18n/en/a.json", STAGED: "docs/reference/storage.md" }, ["check"]);
  check({ STAGED: "rename" }, ["check-fast", "check-app"]);
  check({ UNTRACKED: "crates/app/src/new.rs" }, ["check-fast", "check-app"]);
  check({ MODIFIED: "crates/app/src/main.rs", STAGED: "crates/core/src/lib.rs" }, ["check"]);
  check({ STAGED: "Cargo.lock" }, ["check"]);
  check({ UNTRACKED: "scripts/unknown" }, ["check"]);
  check({ MODIFIED: "fail" }, ["check"]);
  check({ STAGED: "crates/app/src/new.rs", FAKE_CARGO_EXIT: "1" }, ["check-fast"], false);
});

test("下游检查从依赖声明取包，任一目标失败都不放行", (t) => {
  const { write, run, trace } = fixture(t);
  for (const name of ["app", "server", "tools", "afsk1200-worker", "core"]) {
    const dependency = name === "core" ? "" : "[dependencies]\nham-web-core.workspace = true\n";
    write(`crates/${name}/Cargo.toml`, `[package]\nname = "ham-web-${name}"\n${dependency}`);
  }
  run("sh", ["scripts/quality-rust.sh", "dependents"]);
  assert.deepEqual(trace(), [
    "check --tests -p ham-web-app -p ham-web-server -p ham-web-tools",
    "check --target wasm32-unknown-unknown -p ham-web-afsk1200-worker -p ham-web-app",
  ]);
  run("sh", ["scripts/quality-rust.sh", "dependents"], { FAKE_CARGO_EXIT: "1" }, false);
  assert.equal(trace().length, 3);
});

test("沙箱里开发与发布都先移走旧产物；编译期间没有临时配置，挂断后不残留", (t) => {
  const { root, write, run } = fixture(t);
  write("crates/app/Trunk.toml", readFileSync("crates/app/Trunk.toml", "utf8"));
  write("bin/cargo", `#!/bin/sh
for file in crates/app/.trunk-agent-*; do [ ! -e "$file" ] || exit 7; done
echo '{"reason":"compiler-artifact","target":{"name":"ham-web-server","kind":["bin"]},"executable":"${root}/bin/server"}'
`);
  write("bin/server", "#!/bin/sh\nexec sleep 5\n");
  write("bin/trunk", `#!/bin/sh
while [ "$1" != --dist ]; do shift; done
if [ -e "$2/old.js" ]; then echo "旧产物仍在"; else echo "产物目录已让开"; fi
if [ -n "$HANG_UP" ]; then kill -HUP "$PPID"; exec sleep 5; fi
`);
  const dev = join(root, "target/agent-dist");
  const release = join(root, "target/agent/release-dist");
  const env = { APP_DIR: "crates/app", HAM_MODE: "agent", CODEBUDDY_SAFE_DELETE_SANDBOX: "1",
    DEV_TARGET_DIR: "target/agent", DEV_DIST_DIR: dev, DIST_DIR: release, HAM_WASM_OPT_CACHE: "0" };
  const old = () => {
    write("target/agent-dist/old.js", "旧");
    write("target/agent/release-dist/old.js", "旧");
  };
  const leftovers = () => readdirSync(join(root, "crates/app")).filter((name) => name.startsWith(".trunk-agent-"));
  old();
  assert.match(run("node", ["scripts/serve-dev.mjs", "--full"], { ...env, HANG_UP: "1" }, false), /产物目录已让开/);
  assert.deepEqual(leftovers(), []);
  assert.match(run("sh", ["scripts/trunk-release.sh"], env), /产物目录已让开/);
  old();
  const human = { ...env, HAM_MODE: "human" };
  assert.match(run("sh", ["scripts/trunk-release.sh"], human), /旧产物仍在/);
});

test("Agent 配置独占创建，冲突或配置被替换时不删除他人的文件", (t) => {
  const { root, write, run } = fixture(t);
  write("crates/app/Trunk.toml", readFileSync("crates/app/Trunk.toml", "utf8"));
  write("uuid.cjs", `
require("node:crypto").randomUUID = () => "fixed";
require("node:module").syncBuiltinESMExports();
`);
  const name = "crates/app/.trunk-agent-fixed.toml";
  const config = join(root, name);
  const dev = (ok) => run("node", ["--require", "./uuid.cjs", "scripts/serve-dev.mjs"], {
    APP_DIR: "crates/app", HAM_MODE: "agent", DEV_TARGET_DIR: "target/agent",
    DEV_DIST_DIR: join(root, "target/agent-dist"),
  }, ok);
  write(name, "已有配置");
  assert.match(dev(false), /EEXIST/);
  assert.equal(readFileSync(config, "utf8"), "已有配置");
  rmSync(config);
  write("bin/trunk", `#!/bin/sh
mv .trunk-agent-fixed.toml saved.toml || exit 1
printf 替换配置 >.trunk-agent-fixed.toml
`);
  dev(true);
  assert.equal(readFileSync(config, "utf8"), "替换配置");
});

test("Worker 使用实际 wasm、CLI 和产物指纹，缺件或损坏重建，失败不覆盖原件", (t) => {
  const { root, write, run, trace } = fixture(t);
  const input = "alt dir/wasm32-unknown-unknown/wasm-release/ham_web_apt_worker.wasm";
  const dir = "alt dir/ham-workers/apt-worker";
  const js = `${dir}/apt_worker.js`;
  const wasm = `${dir}/apt_worker_bg.wasm`;
  const build = (extra = {}, ok = true) => run("sh", ["scripts/build-decode-worker.sh", "apt"],
    { CARGO_TARGET_DIR: "alt dir", ...extra }, ok);
  write("Cargo.lock", 'name = "wasm-bindgen"\nversion = "1.2.3"\n');
  write(input, "v1");
  write("bin/wasm-bindgen", `#!/bin/sh
if [ "$1" = --version ]; then echo "wasm-bindgen 1.2.3"; exit; fi
echo bindgen >>"$TRACE"
while [ "$1" != --out-dir ]; do shift; done
printf 'glue:' >"$2/apt_worker.js"
cat "$5" >>"$2/apt_worker.js"
if [ -z "$PARTIAL" ]; then cp "$5" "$2/apt_worker_bg.wasm"; fi
`);
  write("bin/mv", `#!/bin/sh
case "$1" in */new) if [ -n "$FAIL_SWAP" ]; then exit 38; fi ;; esac
exec /bin/mv "$@"
`);
  build();
  assert.match(build(), /复用 1 个/);
  assert.equal(trace().filter((line) => line === "bindgen").length, 1);
  assert.match(build({ HAM_WORKER_CACHE: "0" }), /重新生成 1 个/);
  write(js, "damaged");
  build();
  assert.equal(readFileSync(join(root, js), "utf8"), "glue:v1");
  rmSync(join(root, wasm));
  build();
  write(input, "v2");
  const stamp = readFileSync(join(root, dir, ".inputs"));
  for (const fault of ["PARTIAL", "FAIL_SWAP"]) {
    build({ [fault]: "1" }, false);
    assert.equal(readFileSync(join(root, js), "utf8"), "glue:v1");
    assert.equal(readFileSync(join(root, wasm), "utf8"), "v1");
    assert.deepEqual(readFileSync(join(root, dir, ".inputs")), stamp);
  }
  build();
  assert.equal(readFileSync(join(root, wasm), "utf8"), "v2");
  write("Cargo.lock", 'name = "wasm-bindgen"\nversion = "1.2.4"\n');
  assert.match(build({}, false), /不一致/);
});

test("Trunk 发布钩子按目标目录隔离，并发构建和拷贝失败都不会混用 Worker 文件对", (t) => {
  const { root, write, run } = fixture(t);
  const config = readFileSync("crates/app/Trunk.toml", "utf8");
  assert.match(config, /stage = "post_build"\s+command = "sh"\s+command_arguments = \["\.\.\/\.\.\/scripts\/build-decode-worker.sh", "--trunk"\]/);
  assert.doesNotMatch(readFileSync("crates/app/index.html", "utf8"), /copy-dir" href="[^"]+-worker"/);
  write("Cargo.lock", 'name = "wasm-bindgen"\nversion = "1.2.3"\n');
  write("bin/cargo", `#!/bin/sh
set -eu
profile="$CARGO_TARGET_DIR/wasm32-unknown-unknown/wasm-release"
mkdir -p "$profile"
for codec in apt afsk1200; do
  printf %s "$SAMPLE" >"$profile/ham_web_\${codec}_worker.wasm"
done
`);
  write("bin/wasm-bindgen", `#!/bin/sh
set -eu
if [ "$1" = --version ]; then echo "wasm-bindgen 1.2.3"; exit; fi
while [ "$1" != --out-dir ]; do shift; done
cp "$5" "$2/$4.js"
cp "$5" "$2/\${4}_bg.wasm"
`);
  write("bin/cp", `#!/bin/sh
if [ "$#" = 3 ]; then
  # 重新打开锁文件，验证另一个发布者直到拷贝完成前都拿不到锁。
  exec 9<"$CARGO_TARGET_DIR/ham-workers/.publish-lock"
  if command -v lockf >/dev/null 2>&1; then
    lockf -s -t 0 9
    [ "$?" = 75 ] || exit 7
  else
    flock -n 9
    [ "$?" = 1 ] || exit 7
  fi
  if [ -n "$FAIL_COPY" ]; then /bin/cp "$1" "$3"; exit 38; fi
fi
exec /bin/cp "$@"
`);
  const publish = `set -eu
build() {
  mkdir "$1"
  SAMPLE="$1" TRUNK_STAGING_DIR="$PWD/$1" CARGO_TARGET_DIR="$2" sh scripts/build-decode-worker.sh --trunk
}
`;
  run("sh", ["-c", publish + `
build first shared & a=$!
build second shared & b=$!
build other isolated & c=$!
wait "$a"; wait "$b"; wait "$c"
`]);
  for (const sample of ["first", "second", "other"]) {
    for (const codec of ["apt", "afsk1200"]) {
      const dir = join(root, sample, `${codec}-worker`);
      assert.deepEqual(readdirSync(dir).sort(), [`${codec}_worker.js`, `${codec}_worker_bg.wasm`]);
      for (const file of readdirSync(dir)) assert.equal(readFileSync(join(dir, file), "utf8"), sample);
    }
  }
  assert.ok(!existsSync(join(root, "public")));
  run("sh", ["-c", publish + "build failed shared"], { FAIL_COPY: "1" }, false);
  assert.deepEqual(readdirSync(join(root, "failed")), []);
});

test("Trunk 只复用匹配的 wasm-opt，输入、工具、参数或输出变化都要重跑", (t) => {
  const { root, write, run, trace } = fixture(t);
  const input = "publish/.stage/ham-web-app-abc_bg.wasm";
  const output = "custom target/wasm-opt/release/ham-web-app_bg.wasm";
  const build = (extra = {}, ok = true) => run("sh", ["scripts/trunk-release.sh"], {
    APP_DIR: "crates/app", DIST_DIR: join(root, "publish"), CARGO_TARGET_DIR: "custom target",
    HOME: root, TMPDIR: root, ...extra,
  }, ok);
  write("crates/app/Trunk.toml", '[tools]\nwasm_opt = "version_123"\n');
  write("bin/trunk", `#!/bin/sh
set -eu
wasm-opt --version
wasm-opt "--output=$CARGO_TARGET_DIR/wasm-opt/release/ham-web-app_bg.wasm" "\${OPT:--O1}" \\
  "$DIST_DIR/.stage/ham-web-app-abc_bg.wasm" --enable-sign-ext
`);
  const optimizer = `#!/bin/sh
if [ "$1" = --version ]; then echo "wasm-opt version 123 (version_123)"; exit 0; fi
echo "$2" >>"$TRACE"
cp "$3" "\${1#--output=}" || exit 1
exit "\${FAIL_OPT:-0}"
`;
  write("bin/wasm-opt", optimizer);
  write(input, "one");
  write(output, "old");
  build();
  assert.match(build(), /复用主包/);
  assert.deepEqual(trace(), ["-O1"]);
  write(output, "bad");
  build();
  assert.equal(readFileSync(join(root, output), "utf8"), "one");
  write(input, "two");
  build({ FAIL_OPT: "7" }, false);
  assert.equal(readFileSync(join(root, output), "utf8"), "one");
  build();
  assert.equal(readFileSync(join(root, output), "utf8"), "two");
  build({ OPT: "-O2" });
  write("bin/wasm-opt", optimizer + "# 重装同版本工具\n");
  build({ OPT: "-O2" });
  assert.match(build({ OPT: "-O2" }), /复用主包/);
  build({ OPT: "-O2", HAM_WASM_OPT_CACHE: "0" });
  build({ OPT: "-O2", TRUNK_TOOLS_WASM_OPT: "version_999" });
  assert.deepEqual(trace(), ["-O1", "-O1", "-O1", "-O1", "-O2", "-O2", "-O2", "-O2"]);
});

test("开发前置任务、联调后端与 Trunk 使用同一开发目录；发布使用各自的 dist", (t) => {
  const { root, write, run, trace } = fixture(t);
  const original = readFileSync("crates/app/Trunk.toml", "utf8");
  write("crates/app/Trunk.toml", original);
  write("bin/cargo", `#!/bin/sh
if [ "$1" = --list ]; then echo '    run'; exit 0; fi
echo "cargo $*|$CARGO_TARGET_DIR" >>"$TRACE"
case "$*" in *print-executable)
  echo "${root}/bin/release tool"
  exit "\${FAKE_CARGO_EXIT:-0}"
esac
if [ "$1" = build ]; then
  echo '{"reason":"compiler-artifact","target":{"name":"ham-web-server","kind":["bin"]},"executable":"${root}/bin/server"}'
fi
`);
  write("bin/release tool", '#!/bin/sh\necho "tool $*|$CARGO_TARGET_DIR" >>"$TRACE"\n');
  write("bin/server", "#!/usr/bin/env node\nsetInterval(() => {}, 1000);\n");
  write("bin/trunk", `#!/bin/sh
echo "trunk $*|$CARGO_TARGET_DIR" >>"$TRACE"
if [ "$1" = serve ] && [ "$HAM_MODE" = agent ]; then
  for arg do
    case "$arg" in
      --proxy-backend) exit 2 ;;
      *.toml) cp "$arg" "$TRACE.config" || exit 3 ;;
    esac
  done
fi
`);
  write("scripts/prune-build-cache.sh", 'echo "prune|$CARGO_TARGET_DIR" >>"$TRACE"\n');
  const make = (task, env) => {
    write("trace", "");
    run("cargo-make", ["make", "--disable-check-for-updates", task], env);
    return trace();
  };
  for (const [env, cache, dist] of [
    [{}, "target/dev", "target/dev-dist"],
    [{ CURSOR_AGENT: "1" }, "target/agent", "target/agent-dist"],
    [{ DEV_TARGET_DIR: "dev custom", CARGO_TARGET_DIR: "other" }, "dev custom", "target/dev-dist"],
  ]) {
    const steps = make("dev-full", env);
    assert.match(steps[0], /i18n-pack/);
    assert.doesNotMatch(steps[0], /--release/);
    assert.match(steps[1], /^prune/);
    assert.match(steps[2], /--bin ham-web-server/);
    assert.ok(steps[3].includes(`--dist ${root}/${dist}`));
    if (env.CURSOR_AGENT) {
      const config = readFileSync(join(root, "trace.config"), "utf8");
      assert.equal(config.match(/^\[\[proxy\]\]/gm)?.length, 1);
      assert.match(config, /127\.0\.0\.1:3031\/api\//);
      const path = steps[3].match(/--config (.+\.toml)\|/)[1];
      assert.ok(!existsSync(path), "退出后应移除临时代理配置");
      assert.equal(readFileSync(join(root, "crates/app/Trunk.toml"), "utf8"), original);
    }
    for (const step of [steps[0], steps[2], steps[3]]) {
      assert.equal(resolve(root, step.split("|")[1]), join(root, cache), step);
    }
  }
  const agent = { CURSOR_AGENT: "1" };
  assert.equal(make("dev", agent).length, 3);
  const release = make("build-web", agent);
  assert.equal(release.filter((s) => s.includes("i18n-pack")).length, 1);
  assert.match(release[0], /--release -- print-executable/);
  assert.equal(release.filter((s) => s.includes("print-executable")).length, 1);
  assert.match(release[1], /^tool i18n-pack/);
  const distSteps = release.filter((s) => /trunk build|postbuild/.test(s));
  assert.equal(distSteps.length, 2);
  for (const step of distSteps) {
    assert.ok(step.includes(`${root}/target/agent/release-dist`), step);
  }
  assert.match(distSteps[1], /^tool postbuild /);
  const budget = make("size-check", agent);
  assert.match(budget[0], /--release -- print-executable/);
  assert.match(budget[1], /^tool size-check /);
  write("trace", "");
  run("cargo-make", ["make", "--disable-check-for-updates", "size-check"], {
    ...agent, FAKE_CARGO_EXIT: "3", HAM_RELEASE_TOOL: join(root, "bin/release tool"),
  }, false);
  assert.equal(trace().length, 1, "编译失败时即使旧工具仍在也不执行");
});
