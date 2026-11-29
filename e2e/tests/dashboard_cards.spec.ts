import { expect, stubApi, test } from "./fixtures";

const DAYS = Array.from({ length: 30 }, (_, i) => ({
  date: `2026-11-${String(i + 1).padStart(2, "0")}`,
  flux: 90 + (i % 7),
}));

const REPORTS = [
  { receiver: "K1AA", freq_khz: 14074, band: "20m", mode: "FT8", snr: -12, flow_start_seconds: 1_764_000_000, receiver_locator: "FN31" },
  { receiver: "W2BB", freq_khz: 14074, band: "20m", mode: "FT8", snr: -8, flow_start_seconds: 1_764_000_100, receiver_locator: "FM18" },
  { receiver: "G3CC", freq_khz: 14074, band: "20m", mode: "FT8", snr: -15, flow_start_seconds: 1_764_000_200, receiver_locator: "IO91" },
  { receiver: "JA1DD", freq_khz: 14074, band: "20m", mode: "FT8", snr: -18, flow_start_seconds: 1_764_000_300, receiver_locator: "PM95" },
];

test("仪表盘：太阳通量趋势与 PSKR 覆盖率都来自真实接口", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "station-info",
      JSON.stringify({ callsign: "BG1AAA", operator: "", gridsquare: "FN31", rig: "", antenna: "" }),
    );
  });
  await stubApi(page, {
    "/api/solar/history": { source: "NOAA SWPC", days: DAYS },
    "/api/psk-reporter": { reports: REPORTS },
  });
  await page.goto("/dashboard");

  await expect(page.getByRole("heading", { name: "太阳通量趋势（近 30 天）" })).toBeVisible();
  await expect(page.getByText("NOAA SWPC").first()).toBeVisible();

  const pskr = page.getByRole("link", { name: /PSKR 覆盖率/ });
  await expect(pskr).toBeVisible();
  await expect(pskr).toContainText("4 / 8");
  await expect(pskr).toContainText("50%");
});
