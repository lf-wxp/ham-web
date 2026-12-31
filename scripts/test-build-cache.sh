#!/bin/sh
# 只运行临时工作区中的脚本副本，连默认的 target/、外部开发目录和故障注入都在沙盒内。
set -eu
export LC_ALL=C CDPATH=
unset KEEP_BUILDS DRY_RUN CLEAN_STALE_DAYS fault
cd -P "$(dirname "$0")/.."
box=$(mktemp -d "${TMPDIR:-/tmp}/ham-cache.XXXXXXXX")
box=$(cd -P "$box" && pwd -P)
trap '
  status=$?
  if [ "$status" != 0 ]; then cat "$box/test.log" >&3; fi
  rm -rf -- "$box"
' EXIT
exec 3>&2 >"$box/test.log" 2>&1
work=$box/work
mkdir -p "$work/scripts" "$work/target" "$box/bin" "$box/tmp"
cp scripts/prune-build-cache.sh scripts/clean-stale-build.sh scripts/cache-scope.sh "$work/scripts/"
cd "$work"
printf '[workspace]\nmembers = [\n  "crates/app",\n  "crates/core",\n]\n' >Cargo.toml
mkdir -p crates/app crates/core
printf '[package]\nname = "ham-web-app"\n' >crates/app/Cargo.toml
printf '[package]\nname = "ham-web-core"\n' >crates/core/Cargo.toml
export box TMPDIR="$box/tmp" CARGO_TARGET_DIR="$work/target" DEV_TARGET_DIR="target/dev cache"
export real_find real_ls real_rm
real_find=$(command -v find)
real_ls=$(command -v ls)
real_rm=$(command -v rm)
cat >"$box/bin/find" <<'SH'
#!/bin/sh
set -eu
case " $* " in
  *' -mindepth 3 '*)
    echo "$PWD" >>"$box/scans"
    if [ "${fault:-}" = pause ] && [ ! -f "$box/paused" ]; then
      : >"$box/paused"
      i=0
      while [ ! -f "$box/go" ]; do
        i=$((i+1)); [ "$i" -lt 200 ] || exit 1
        sleep 0.05
      done
    fi
    if [ "${fault:-}" = files ]; then "$real_find" "$@"; exit 31; fi ;;
  *' -mtime '*) if [ "${fault:-}" = recent ]; then exit 32; fi ;;
  *' -perm '*) if [ "${fault:-}" = bins ]; then exit 33; fi ;;
esac
exec "$real_find" "$@"
SH
cat >"$box/bin/ls" <<'SH'
#!/bin/sh
"$real_ls" "$@" || exit 1
if [ "${fault:-}" = order ]; then exit 34; fi
SH
cat >"$box/bin/nm" <<'SH'
#!/bin/sh
# 不依赖 find 的枚举顺序：第一个成功，第二个失败或没有可核对的引用。
if [ -e "$box/one" ]; then
  case "${fault:-}" in nm) echo "模拟 nm 失败" >&2; exit 35 ;; refs) exit 0 ;; esac
fi
: >"$box/one"
echo "0000 OSO /path with spaces/ham_web_core-cccccccccccccccc.${2##*/}.rcgu.o"
SH
cat >"$box/bin/rm" <<'SH'
#!/bin/sh
# 目标文件必须先移出再整目录删，逐个删除会在沙箱里长时间占住 Cargo 锁。
case "$*" in *.rcgu.o*) echo "不应逐个删除目标文件" >&2; exit 36 ;; esac
case "${3:-}" in
  "$PWD"/.ham-web-prune.????????)
    acquire() {
      if command -v lockf >/dev/null 2>&1; then lockf -s -t 0 4; else flock -n -E 75 4; fi
    }
    for file in .cargo-lock .cargo-build-lock .cargo-artifact-lock; do
      acquire 4<"$file" || { echo "删除前未放开 $file" >&2; exit 37; }
    done
    if [ "${fault:-}" = batch ]; then printf '%s\n' "$3" >"$box/batch"; exit 38; fi ;;
esac
exec "$real_rm" "$@"
SH
chmod +x "$box/bin/"*
export PATH="$box/bin:$PATH"

fail() { echo "缓存回收测试失败：$*" >&2; exit 1; }
exists() { [ -e "$1" ] || fail "误删或未生成 $1"; }
gone() { [ ! -e "$1" ] || fail "不应存在 $1"; }
prune() { sh "$work/scripts/prune-build-cache.sh" "$@"; }
stale() { sh "$work/scripts/clean-stale-build.sh"; }
reject() { if "$@" >"$box/result" 2>&1; then fail "应失败：$*"; fi; }
acquire() {
  if command -v lockf >/dev/null 2>&1; then lockf -s -t 0 9; else flock -n -E 75 9; fi
}
wait_for() {
  i=0
  until "$@"; do
    i=$((i+1))
    [ "$i" -lt 200 ] || fail "等待超时：$*"
    sleep 0.05
  done
}
idle() { acquire 9<"$work"; }

a=aaaaaaaaaaaaaaaa
b=bbbbbbbbbbbbbbbb
c=cccccccccccccccc
variant() {
  dir=$1/build/ham-web-core/$2
  mkdir -p "$dir/out" "$dir/fingerprint"
  echo '{}' >"$dir/fingerprint/lib-ham_web_core.json"
  touch -t "$3" "$dir/fingerprint/invoked.timestamp"
  dep=$dir/out/ham_web_core-$2.d
  printf '%s: crates/core/src/lib.rs\n' "$dep" >"$dep"
}
fixture() {
  mkdir -p "$1"
  for file in .cargo-lock .cargo-artifact-lock .cargo-build-lock; do : >"$1/$file"; done
  variant "$1" "$a" 200001010000
  variant "$1" "$b" 200101010000
  variant "$1" "$c" 200201010000
}

p=$CARGO_TARGET_DIR/debug
pkg=$p/build/ham-web-core
fixture "$p"
variant "$p" dddddddddddddddd 199901010000
echo "# env-dep:CARGO_MANIFEST_DIR=$box/other/crates/core" >>"$dep"
variant "$p" eeeeeeeeeeeeeeee 199901010000
printf '%s: another/src/lib.rs\n' "$dep" >"$dep"
variant "$p" ffffffffffffffff 199901010000
touch "$dir/out/libham_web_core.rmeta"
mkdir -p "$pkg/0000000000000000/out" "$p/build/ham-web-unlisted" "$p/build/serde" \
  "$CARGO_TARGET_DIR/.prune-trash" "$CARGO_TARGET_DIR/unknown" "$p/incremental/empty"
for name in build test ham_web_unknown ham_web_core another; do
  mkdir -p "$p/incremental/$name-123/s-old"
done
# 即便 build / test 出现在本工作区的有效依赖文件中，也不能据此认领同名增量缓存。
for name in build test; do
  hash=1111111111111111
  if [ "$name" = test ]; then hash=2222222222222222; fi
  dir=$pkg/$hash
  mkdir -p "$dir/out" "$dir/fingerprint"
  touch "$dir/fingerprint/invoked.timestamp" "$dir/fingerprint/test-integration-test-$name.json"
  dep=$dir/out/$name-$hash.d
  printf '%s: crates/core/tests/%s.rs\n' "$dep" "$name" >"$dep"
done
touch "$box/sentinel" "$CARGO_TARGET_DIR/unknown.log"
echo "$box/sentinel" >"$CARGO_TARGET_DIR/.prune-trash/objects.list"
out=$pkg/$c/out
obj=$out/ham_web_core-$c
touch "$out/a" "$out/b" "$obj.a.rcgu.o" "$obj.b.rcgu.o" "$obj.old.rcgu.o" "$out/other.rcgu.o"
chmod +x "$out/a" "$out/b"

for n in 0 00 0000 '' -1 abc; do (KEEP_BUILDS=$n reject prune); done
(DRY_RUN=00 reject prune)
(CLEAN_STALE_DAYS=00 reject stale)
reject prune --locked "$p" "$box"
for file in .cargo-lock .cargo-artifact-lock .cargo-build-lock; do
  mv "$p/$file" "$box/saved"
  prune
  gone "$p/$file"
  mv "$box/saved" "$p/$file"
  (acquire; prune) 9<"$p/$file"
  exists "$pkg/$a"
done
(acquire; prune) 9<"$CARGO_TARGET_DIR"
exists "$pkg/$a"
for fault in files order bins nm; do
  rm -f "$box/one"
  fault=$fault reject prune
  exists "$pkg/$a"; exists "$obj.old.rcgu.o"
done
unset fault
rm -f "$box/one"
(DRY_RUN=1 fault=refs prune) >"$box/refs"
grep -Fq "$a" "$box/refs" || fail "未扫描到可清理变体"
if grep -Fq old.rcgu.o "$box/refs"; then fail "部分引用缺失却仍要删除"; fi
chmod -x "$out/a" "$out/b"
(DRY_RUN=1 prune) >"$box/refs"
if grep -Fq old.rcgu.o "$box/refs"; then fail "缺少可执行文件却仍要删除"; fi
chmod +x "$out/a" "$out/b"
unmarked=$p/.ham-web-prune.abcdefgh
mkdir -p "$unmarked/objects"
echo "旧版无标记批次" >"$unmarked/objects/keep"
(DRY_RUN=1 prune --background) >"$box/preview"
grep -Fq "$a" "$box/preview" || fail "预览未列出旧变体"
prune --preview >"$box/summary"
grep -Fq '变体 1 份、旧目标文件 1 个、遗留批次 0 个' "$box/summary" || fail "候选数量与逐项预览不一致"
grep -Fq '预计可回收' "$box/summary" || fail "预览遗漏体积"
exists "$pkg/$a"; exists "$obj.old.rcgu.o"; exists "$unmarked/objects/keep"
gone "$CARGO_TARGET_DIR/.ham-web-prune.stamp"

# 在整批删除前模拟中断，遗留物必须来自真实移动路径，而不是手工猜一个可被认领的目录。
(fault=batch reject prune)
exists "$box/batch"
IFS= read -r batch <"$box/batch"
exists "$batch/.owner"; exists "$batch/.entries"
exists "$batch/ham-web-core-$a/out"; exists "$batch/objects/ham_web_core-$c.old.rcgu.o"
gone "$pkg/$a"; exists "$pkg/$b"; exists "$pkg/$c"
gone "$obj.old.rcgu.o"; exists "$obj.a.rcgu.o"; exists "$obj.b.rcgu.o"; exists "$out/other.rcgu.o"
exists "$pkg/ffffffffffffffff"
(fault=files reject prune)
exists "$batch"

# 即使已没有 build/ 和新候选，也要先拿齐三把锁。预览和执行都不能认领其他工作区或异名副本。
mv "$p/build" "$box/live"
renamed=$p/.ham-web-prune.renamed1
cp -R "$batch" "$renamed"
skip_batch() {
  (DRY_RUN=1 prune) >"$box/preview"
  if grep -Fq '.ham-web-prune.' "$box/preview"; then fail "预览误认批次：$1"; fi
  grep -Fq '预计可回收 0 KiB' "$box/preview" || fail "估算误计批次：$1"
  prune
  exists "$batch"; exists "$renamed/.owner"; exists "$unmarked/objects/keep"
}
for file in .cargo-lock .cargo-artifact-lock .cargo-build-lock; do
  (acquire; skip_batch "$file 忙") 9<"$p/$file"
  mv "$p/$file" "$box/saved"
  skip_batch "缺少 $file"
  mv "$box/saved" "$p/$file"
done
mkdir "$box/other"
cp -R Cargo.toml crates scripts "$box/other/"
(work=$box/other; skip_batch "共享目标目录的其他工作区")
mv "$batch/.owner" "$box/owner"
skip_batch "批次缺少标记"
printf 'ham-web-prune/v2\000%s\000%s\000' "$work" "$batch" >"$batch/.owner"
skip_batch "未知标记版本"
printf 'ham-web-prune/v1\000%s\000%s\000' "$work" "$CARGO_TARGET_DIR/release/${batch##*/}" >"$batch/.owner"
skip_batch "其他 profile 的同名批次"
mv "$box/owner" "$batch/.owner"
cp "$batch/.entries" "$box/entries"
echo "ham-web-unlisted-$a" >>"$batch/.entries"
skip_batch "批次清单含未知包"
mv "$box/entries" "$batch/.entries"
for path in "$batch" "$batch/.owner" "$batch/.entries" "$batch/objects" \
  "$batch/objects/ham_web_core-$c.old.rcgu.o" "$batch/ham-web-core-$a/out"; do
  mv "$path" "$box/moved"
  ln -s "$box/moved" "$path"
  skip_batch "符号链接 $path"
  [ -L "$path" ] || fail "误删批次中的链接 $path"
  unlink "$path"
  mv "$box/moved" "$path"
done
for extra in .unknown objects/ham_web_core-$c.foreign.rcgu.o; do
  echo "不得误删" >"$batch/$extra"
  skip_batch "批次混入 $extra"
  mv "$batch/$extra" "$box/extra"
done

du -sk "$batch" >"$box/size"
kib=$(awk '{ print $1 }' "$box/size")
[ "$kib" -gt 0 ] || fail "遗留批次未占用磁盘块"
prune --preview >"$box/summary"
(DRY_RUN=1 prune) >"$box/preview"
(DRY_RUN=1 stale) >"$box/stale"
for result in summary preview stale; do
  grep -Fq "变体 0 份、旧目标文件 0 个、遗留批次 1 个，预计 $kib KiB" "$box/$result" || fail "$result 遗漏遗留批次"
  grep -Fq "预计可回收 $kib KiB" "$box/$result" || fail "$result 合计体积不符"
done
grep -Fxq "${batch##*/}" "$box/preview" || fail "逐项预览未列出批次"
exists "$batch/.owner"; exists "$batch/objects/ham_web_core-$c.old.rcgu.o"
prune
gone "$batch"; exists "$renamed/.owner"; exists "$unmarked/objects/keep"
mv "$box/live" "$p/build"

# 旧批次与新候选并存，放锁后两批都应删除，不得顺带清掉未认领的目录。
touch "$obj.old.rcgu.o"
(fault=batch reject prune)
IFS= read -r batch <"$box/batch"
exists "$batch/objects/ham_web_core-$c.old.rcgu.o"
variant "$p" "$a" 200001010000
prune --preview >"$box/summary"
grep -Fq '变体 1 份、旧目标文件 0 个、遗留批次 1 个' "$box/summary" || fail "新旧候选未合并"
prune
gone "$batch"; gone "$pkg/$a"; exists "$renamed/.owner"; exists "$unmarked/objects/keep"
for dir in "$p"/.ham-web-prune.*; do
  case "$dir" in "$renamed" | "$unmarked") ;; *) fail "新批次未删除：$dir" ;; esac
done

# 一个深层文件仍活跃就必须保留整个变体；空目录也不能在预览里被顺手 rmdir。
find "$CARGO_TARGET_DIR" -exec touch -t 200101010000 {} +
touch "$pkg/$c/out/new"
(fault=recent reject stale)
(acquire; stale) 9<"$p/.cargo-build-lock"
exists "$pkg/$b"
find target -print >"$box/before"
(DRY_RUN=1 stale) >"$box/preview"
grep -Fq "$b" "$box/preview" || fail "未列出过期变体"
find target -print >"$box/after"
cmp "$box/before" "$box/after"
stale
gone "$pkg/$b"; exists "$pkg/$c"
gone "$pkg/1111111111111111"; gone "$pkg/2222222222222222"
for entry in "$box/sentinel" target/unknown target/unknown.log target/.prune-trash/objects.list \
  "$p/build/ham-web-unlisted" "$p/build/serde" "$pkg/0000000000000000" "$pkg/dddddddddddddddd" \
  "$pkg/eeeeeeeeeeeeeeee" "$p/incremental/empty"; do
  exists "$entry"
done
for name in build test ham_web_unknown ham_web_core another; do exists "$p/incremental/$name-123/s-old"; done

# 从仓库外启动，验证相对路径、带空格的外部绝对路径和指向同一路径的别名。
cd "$box"
dev="$work/target/dev cache/wasm32-unknown-unknown/debug"
fixture "$dev"
: >"$box/scans"
(KEEP_BUILDS=01 prune)
gone "$dev/build/ham-web-core/$b"; exists "$dev/build/ham-web-core/$c"
[ "$(wc -l <"$box/scans")" -eq 2 ] || fail "开发目录漏扫或重复扫描"
# 人在终端里回收时也要扫到 agent 的编译目录；在 agent 里它就是常规目录，只扫一次。
fixture "$work/target/agent/debug"
: >"$box/scans"
(KEEP_BUILDS=1 prune)
gone "$work/target/agent/debug/build/ham-web-core/$b"; exists "$work/target/agent/debug/build/ham-web-core/$c"
[ "$(wc -l <"$box/scans")" -eq 3 ] || fail "漏扫 agent 目录"
: >"$box/scans"
(CARGO_TARGET_DIR="$work/target/agent" DRY_RUN=1 prune)
[ "$(wc -l <"$box/scans")" -eq 2 ] || fail "agent 目录重复扫描"
: >"$box/scans"
(DEV_TARGET_DIR=target/agent DRY_RUN=1 prune)
[ "$(wc -l <"$box/scans")" -eq 2 ] || fail "开发目录与 agent 目录相同但不相邻时重复扫描"
rm -rf "$work/target/agent"
DEV_TARGET_DIR="$box/external dev"
fixture "$DEV_TARGET_DIR/debug"
ln -s "$DEV_TARGET_DIR" "$work/alias"
CARGO_TARGET_DIR=alias
: >"$box/scans"
(DRY_RUN=1 prune) >"$box/preview"
[ "$(wc -l <"$box/scans")" -eq 1 ] || fail "相同目录重复扫描"

# 日戳只在成功后写入。用有界握手稳定复现扫描期间的前台和后台竞争。
log=$DEV_TARGET_DIR/.ham-web-prune.log
stamp=$DEV_TARGET_DIR/.ham-web-prune.stamp
(acquire; prune --background; wait_for idle) 9<"$DEV_TARGET_DIR/debug/.cargo-build-lock"
gone "$stamp"
(fault=files prune --background)
wait_for idle
gone "$stamp"
grep -Fq '退出码 31' "$log" || fail "丢失后台失败诊断"
: >"$box/scans"
(fault=pause prune --background)
wait_for test -e "$box/paused"
prune --background
prune
exists "$DEV_TARGET_DIR/debug/build/ham-web-core/$a"
: >"$box/go"
wait_for idle
exists "$stamp"
gone "$DEV_TARGET_DIR/debug/build/ham-web-core/$a"
prune --background
wait_for idle
[ "$(wc -l <"$box/scans")" -eq 1 ] || fail "后台重入或未遵守 24 小时间隔"
(KEEP_BUILDS=1 prune)
gone "$DEV_TARGET_DIR/debug/build/ham-web-core/$b"
touch -t 200001010000 "$stamp"
prune --background
wait_for idle
[ "$(wc -l <"$box/scans")" -eq 3 ] || fail "未恢复每日回收"

# 只清固定目录，不允许通过路径参数或符号链接扩大范围。
scope() { sh "$work/scripts/cache-scope.sh" "$@"; }
mkdir -p "$work/target/dev/debug" "$work/target/agent/ham-workers" "$work/target/dev-dist" \
  "$work/target/agent-dist" "$work/dist" "$work/tmp"
touch "$work/target/dev/debug/.cargo-lock" "$work/target/agent-dist/.trunk-lock"
touch "$work/target/agent/ham-workers/.publish-lock"
scope status >"$box/status"
grep -Fq "$work/target/dev" "$box/status" || fail "缺少开发目录占用"
reject scope "$box"
(DRY_RUN=1 scope dev)
(acquire; reject scope dev) 9<"$work/target/dev/debug/.cargo-lock"
(acquire; reject scope agent) 9<"$work/target/agent-dist/.trunk-lock"
(acquire; reject scope agent) 9<"$work/target/agent/ham-workers/.publish-lock"
(acquire; reject scope dev) 9<"$work"
grep -Fq '缓存回收正在运行' "$box/result" || fail "锁忙时没有说明原因"
exists "$work/target/dev"; exists "$work/target/agent"
scope agent
gone "$work/target/agent"; gone "$work/target/agent-dist"
exists "$work/target/dev"; exists "$work/target/dev-dist"
ln -s "$box" "$work/target/agent"
reject scope agent
scope dev
gone "$work/target/dev"; gone "$work/target/dev-dist"
exists "$work/target/agent"; exists "$work/dist"; exists "$work/tmp"
exists "$DEV_TARGET_DIR"; exists "$box/sentinel"; exists "$p"

# 沙箱里 Trunk 启动前移走旧产物：只认两个 Agent 专用目录，占用中不动，其他环境不介入。
rm -f "$work/target/agent"
fresh() { HAM_MODE=agent CODEBUDDY_SAFE_DELETE_SANDBOX=1 sh "$work/scripts/cache-scope.sh" fresh-dist "$1"; }
for dir in "$work/target/agent/release-dist" "$work/target/agent-dist" "$work/dist" "$box/outside"; do
  mkdir -p "$dir/.stage"
  touch "$dir/old.js" "$dir/.stage/new.js" "$dir/.trunk-lock"
done
for dir in "$work/target/agent/release-dist" "$work/target/agent-dist"; do
  (HAM_MODE=human CODEBUDDY_SAFE_DELETE_SANDBOX=1 scope fresh-dist "$dir")
  (unset CODEBUDDY_SAFE_DELETE_SANDBOX; HAM_MODE=agent scope fresh-dist "$dir")
  (acquire; reject fresh "$dir") 9<"$dir/.trunk-lock"
  exists "$dir/old.js"
  fresh "$dir"
  gone "$dir"
  fresh "$dir"
done
fresh "$work/dist"; exists "$work/dist/old.js"
fresh "$box/outside"; exists "$box/outside/old.js"
ln -s "$box/outside" "$work/target/agent-dist"
fresh "$work/target/agent-dist"; exists "$box/outside/old.js"
for dir in "$work"/target/agent/.old-dist.*; do gone "$dir"; done
echo "✓ 缓存回收隔离测试通过" >&3
