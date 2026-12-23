import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

type Backup = Record<string, string>;
const digest = (value: string) => createHash("sha256").update(value).digest("hex");
const designs = (name: string) => JSON.stringify({
  designs: [{
    id: 1, name, saved_at: "2026-01-01",
    model: {
      wires: [{ a: [-5, 0, 0], b: [5, 0, 0], radius: 0.001, segments: 21 }],
      feeds: [{ wire: 0, at: 0.5, volts: 1 }], freq_hz: 14_074_000, ground: { kind: "free" },
    },
  }],
});
const names = (raw: string) => JSON.parse(raw).designs.map((d: { name: string }) => d.name);
const log = (callsign: string) => JSON.stringify({
  entries: [{ id: 1, date: "2026-01-01", time: "12:00", freq: "14.074", mode: "FT8", callsign, remark: "" }],
});

async function restore(page: Page, data: Backup, merge = false) {
  const inputs = page.locator('section#backup input[type="file"]');
  await inputs.nth(merge ? 1 : 0).setInputFiles({
    name: "backup.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(data)),
  });
  await expect(page.locator('[data-slot="toast-text"]').filter({ hasText: merge ? /^已合并/ : /^已恢复/ })).toBeVisible();
  await expect(inputs.first()).toBeEnabled();
}

async function download(page: Page): Promise<Backup> {
  const file = page.waitForEvent("download");
  await page.getByRole("button", { name: "导出备份" }).click();
  return JSON.parse(await readFile(await (await file).path(), "utf8"));
}

// 只模拟已登录账号的启动轮；真实浏览器负责快照、IndexedDB、合并及基线落盘。
async function sync(page: Page, cloud: Backup, expected = /已自动同步/) {
  const manifest = () => Object.fromEntries(Object.entries(cloud).map(([k, v]) => [k, digest(v)]));
  const info = { size: 100, updated_at: 1_700_000_000, fingerprint: 123 };
  await page.route("**/api/account/**", async (route) => {
    const req = route.request();
    switch (new URL(req.url()).pathname) {
      case "/api/account/session":
        return route.fulfill({ json: {
          enabled: true, registration_open: true,
          user: { id: 7, username: "e2e-user", created_at: 1_700_000_000, backup: info },
        } });
      case "/api/account/sync/manifest":
        return route.fulfill({ json: { ...info, keys: manifest() } });
      case "/api/account/sync/pull": {
        const keys: string[] = req.postDataJSON().keys;
        return route.fulfill({ json: { values: Object.fromEntries(keys.map(k => [k, cloud[k]])) } });
      }
      case "/api/account/sync/push": {
        const current = manifest();
        for (const { key, base, value } of req.postDataJSON().changes) {
          expect(base ?? null).toBe(current[key] ?? null);
          if (value === null) delete cloud[key];
          else cloud[key] = value;
        }
        return route.fulfill({ json: { info, keys: manifest() } });
      }
      default:
        return route.fulfill({ status: 404 });
    }
  });
  await page.evaluate(() => localStorage.setItem("sync-channel", "account"));
  await page.reload();
  await expect(page.getByTestId("account-panel").getByRole("status")).toContainText(expected);
}

test("账号同步：刷新后按共同版本合并统计与不同题目的笔记，不重复计数", async ({ page }) => {
  const stats = (answered: number) => JSON.stringify({ categories: {}, subs: {}, answered, correct: answered, banks: {} });
  const cloud: Backup = { "study-stats": stats(1), "question-notes": '{"Q":"原文"}' };
  await page.goto("/backup");
  await restore(page, cloud);
  await sync(page, cloud);
  await page.evaluate(value => {
    localStorage.setItem("study-stats", value);
    localStorage.setItem("question-notes", '{"Q":"本机改写"}');
  }, stats(2));
  cloud["study-stats"] = stats(5);
  cloud["question-notes"] = '{"Q":"原文","R":"另一端新增"}';
  for (let round = 0; round < 2; round++) {
    await page.reload();
    await expect(page.getByTestId("account-panel").getByRole("status")).toContainText("已自动同步");
    const local = await page.evaluate(() => ({
      count: JSON.parse(localStorage.getItem("study-stats")!).answered,
      notes: JSON.parse(localStorage.getItem("question-notes")!),
    }));
    expect(local).toEqual({ count: 6, notes: { Q: "本机改写", R: "另一端新增" } });
    expect(JSON.parse(cloud["study-stats"]).answered).toBe(local.count);
    expect(JSON.parse(cloud["question-notes"])).toEqual(local.notes);
  }
});

test("NEC 设计存档：快照过期时导出、手动合并与账号合并都使用权威值", async ({ page }) => {
  await page.goto("/backup");
  await restore(page, { "nec-designs": designs("本机") });
  await page.evaluate((stale) => {
    localStorage.setItem("nec-designs", stale);
    localStorage.setItem("nec-designs:kv-version", "1");
  }, designs("过期快照"));
  await page.reload();
  expect(names((await download(page))["nec-designs"])).toEqual(["本机"]);
  await restore(page, { "nec-designs": designs("文件") }, true);
  await page.evaluate(() => localStorage.removeItem("nec-designs"));
  const cloud = { "nec-designs": designs("云端") };
  await sync(page, cloud);
  expect(names(cloud["nec-designs"])).toEqual(["本机", "文件", "云端"]);
  // 清掉快照再开页，证明不是只改了 localStorage 和内存缓存。
  await page.evaluate(() => {
    localStorage.setItem("sync-channel", "off");
    localStorage.removeItem("nec-designs");
  });
  await page.reload();
  expect((await download(page))["nec-designs"]).toBe(cloud["nec-designs"]);
});

test("账号合并：同号不同通联的扫描件随日志落盘，坏存档跳过，未知项保留本机", async ({ page }) => {
  await page.goto("/backup");
  const [a, b] = await page.evaluate(() => ["#000", "#fff"].map(color => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    return canvas.toDataURL();
  }));
  await restore(page, {
    logbook: log("JA1AAA"), "qsl-image:1": a, "qsl-image-index": "[1]",
    "nec-designs": designs("本机"), "e2e-unknown": "本机",
  });
  const cloud: Backup = {
    logbook: log("W1AW"), "qsl-image:1": b, "nec-designs": "{", "e2e-unknown": "远端",
  };
  await sync(page, cloud, /无法安全合并/);
  const data = await download(page);
  expect(JSON.parse(data.logbook).entries.map((e: { callsign: string }) => e.callsign)).toEqual(["JA1AAA", "W1AW"]);
  expect(JSON.parse(data["qsl-image-index"])).toEqual([1, 2]);
  expect(data["qsl-image:1"]).toBe(a);
  expect(data["qsl-image:2"]).toBe(b);
  expect(cloud).toMatchObject({ logbook: data.logbook, "qsl-image:1": a, "qsl-image:2": b, "e2e-unknown": "本机" });
  expect(cloud["nec-designs"]).toBe("{");
  expect(names(data["nec-designs"])).toEqual(["本机"]);
  const base = await page.evaluate(() => JSON.parse(localStorage.getItem("account-sync-state")!).keys);
  expect(base["qsl-image:2"].r).toBe(digest(b));
  expect(base["nec-designs"]).toBeUndefined();
});
