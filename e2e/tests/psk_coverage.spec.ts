import { expect, stubApi, test } from "./fixtures";

const REPORTS = [
  { receiver: "K1AA", freq_khz: 14074, band: "20m", mode: "FT8", snr: -12, flow_start_seconds: 1_764_000_000, receiver_locator: "FN31" },
  { receiver: "W2BB", freq_khz: 14074, band: "20m", mode: "FT8", snr: -8, flow_start_seconds: 1_764_000_100, receiver_locator: "FM18" },
  { receiver: "G3CC", freq_khz: 14074, band: "20m", mode: "FT8", snr: -15, flow_start_seconds: 1_764_000_200, receiver_locator: "IO91" },
  { receiver: "JA1DD", freq_khz: 14074, band: "20m", mode: "FT8", snr: -18, flow_start_seconds: 1_764_000_300, receiver_locator: "PM95" },
];

test("PSKR：扇区覆盖率按有报告的 8 扇区占比计算", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "station-info",
      JSON.stringify({ callsign: "BG1AAA", operator: "", gridsquare: "FN31", rig: "", antenna: "" }),
    );
  });
  await stubApi(page, { "/api/psk-reporter": { reports: REPORTS } });
  await page.goto("/psk-reporter");
  await page.getByRole("button", { name: "查询" }).click();

  const summary = page.getByRole("region", { name: "方位覆盖率" });
  await expect(summary).toBeVisible();
  await expect(summary.getByText("4 / 8")).toBeVisible();
  await expect(summary.getByText("覆盖 50%")).toBeVisible();
  await expect(summary.getByText("4", { exact: true })).toBeVisible();
});
