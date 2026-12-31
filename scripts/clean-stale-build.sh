#!/bin/sh
# 只回收整个变体都超过 CLEAN_STALE_DAYS（默认 14）天未更新的工作区缓存。
# 与按份数清理共用同一条执行路径，DRY_RUN=1 不改动构建目录。
set -eu
exec sh "$(dirname "$0")/prune-build-cache.sh" --stale
