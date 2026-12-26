import { expect, settleFrames, test } from "./fixtures";
import { synthesizeWav } from "./psk31";

const routes = [
  "/apt-decoder", "/dominoex-decode", "/ft8-decode", "/hell-decode", "/lrpt-decode",
  "/mfsk-decode", "/navtex-decode", "/olivia-decode", "/psk-decode", "/rtty-decode",
  "/sstv-decode", "/thor-decode", "/wefax-decode", "/wspr-decode",
];

for (const style of ["pixel", "modern"] as const) {
  for (const route of routes) {
    test(`解码恢复：${style} ${route} 无效 WAV 后可直接重选录音`, async ({ page }) => {
      await page.addInitScript((skin) => {
        if (window !== window.top) return;
        localStorage.setItem("ui:uiStyle", skin);
        // 只挂起第二次读文件，避免小录音在断言前就处理完。第一次仍走真实解析和错误翻译。
        const resume = new Promise<void>((resolve) => {
          window.addEventListener("resume-read", () => resolve(), { once: true });
        });
        const read = Blob.prototype.arrayBuffer;
        Blob.prototype.arrayBuffer = async function () {
          if (this instanceof File && this.name === "retry.wav") await resume;
          return read.call(this);
        };
      }, style);
      await page.goto(route);
      await expect(page.locator("html")).toHaveAttribute("data-ui-style", style);

      const local = route === "/psk-decode";
      const main = page.locator("#route-content");
      const picker = main.locator('input[type="file"]');
      const drop = main.getByText("点击选择或拖拽音频文件到此处", { exact: true });
      const carrier = main.getByLabel("载波频率（Hz）");
      const alert = main.getByRole("alert");
      const status = main.getByRole("status");
      const cancel = main.getByRole("button", { name: "取消", exact: true });

      await expect(drop).toBeVisible();
      if (local) await carrier.fill("1500");
      await picker.setInputFiles({
        name: "invalid.wav",
        mimeType: "audio/wav",
        buffer: Buffer.from("not a WAV file"),
      });
      await expect(alert).toContainText("不是有效的 WAV 文件", { timeout: 30_000 });
      await expect(alert.getByText("解码失败", { exact: true })).toBeVisible();
      await expect(drop).toBeVisible();
      await expect(picker).toBeEnabled();
      if (local) await expect(carrier).toHaveValue("1500");

      // 从用户看得见的拖放区打开选择器，不能只验证隐藏 input 仍在 DOM 中。
      const [chooser] = await Promise.all([page.waitForEvent("filechooser"), drop.click()]);
      await chooser.setFiles({
        name: "retry.wav",
        mimeType: "audio/wav",
        buffer: synthesizeWav("CQ TEST", 8000, 1500),
      });
      await expect(status).toHaveText(local ? "正在解码，请稍候…" : "正在读取文件…");
      await expect(alert).toHaveCount(0);
      await expect(picker).toHaveCount(0);
      if (local) {
        await expect(cancel).toHaveCount(0);
      } else {
        if (route === "/apt-decoder") await expect(main.getByText("retry.wav")).toBeVisible();
        if (route === "/lrpt-decode") await expect(main.getByText(/计算量大，请耐心等待/)).toBeVisible();
        await expect(main.getByText(/^\d+\.\ds$/)).toBeVisible();
        await cancel.click();
        await expect(drop).toBeVisible();
        await expect(picker).toBeEnabled();
      }
      await page.evaluate(() => window.dispatchEvent(new Event("resume-read")));
      if (local) {
        await expect(main.locator("pre")).toContainText("CQ TEST");
        await main.getByRole("button", { name: "重新选择", exact: true }).click();
        await expect(drop).toBeVisible();
        await expect(picker).toBeEnabled();
        await expect(main.locator("pre")).toHaveCount(0);
      } else {
        // 已取消批次的读取回调不能再报错或把页面切回解码态。
        await settleFrames(page);
        await expect(drop).toBeVisible();
      }
      await expect(status).toHaveCount(0);
      await expect(alert).toHaveCount(0);
    });
  }
}
