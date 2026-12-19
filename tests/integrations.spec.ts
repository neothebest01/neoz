import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("neoz.locale", "en"));
});

const base = "http://127.0.0.1:3124";

test("plays a fixture track and copies configured contact information", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
  await page.goto(base);
  const player = page.getByRole("complementary", { name: "Music player" });
  await expect(player.getByRole("button", { name: "Play", exact: true })).toBeVisible();
  const audio = player.locator("audio");
  await expect.poll(() => audio.evaluate((element: HTMLAudioElement) => element.paused)).toBe(true);
  await player.getByRole("button", { name: "Play", exact: true }).click();
  await expect(player.getByRole("button", { name: "Pause" })).toBeVisible();
  await player.getByRole("button", { name: "Fixture one Test tone" }).click();
  await expect(player.getByRole("slider", { name: "Playback progress" })).toBeEnabled();
  await player.getByRole("slider", { name: "Playback progress" }).press("ArrowRight");
  await expect.poll(() => audio.evaluate((element: HTMLAudioElement) => element.currentTime)).toBeGreaterThan(0);
  const volume = player.getByRole("slider", { name: "Volume" });
  await volume.press("ArrowLeft");
  await expect(volume).toHaveValue("0.64");
  await player.getByRole("button", { name: "Mute", exact: true }).click();
  await expect(player.getByRole("button", { name: "Unmute" })).toBeVisible();
  await player.getByRole("button", { name: "Next track" }).click();
  await expect(player.getByText("Fixture two")).toBeVisible();
  await expect(page.locator(".dynamic-island").getByRole("button", { name: "Fixture two" })).toBeVisible();
  await player.getByRole("button", { name: "Previous track" }).click();
  await expect(player.getByText("Fixture one")).toBeVisible();
  await player.getByRole("button", { name: "Pause" }).click();
  await page.getByRole("button", { name: "Copy Email" }).click();
  await expect(page.getByText("Copied to clipboard.")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("neo@example.test");
  await page.reload();
  await player.getByRole("button", { name: "Fixture one Test tone" }).click();
  await expect(player.getByRole("button", { name: "Unmute" })).toBeVisible();
  await expect(volume).toHaveValue("0.64");
});
