import { expect, test, type WebSocketRoute } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("neoz.locale", "en"));
});

const base = "http://127.0.0.1:3124";
const user = { id: "100000000000000001", username: "fixture", global_name: "Test User" };
const offline = { discord_user: user, discord_status: "offline", activities: [] };
const live = {
  discord_user: user,
  discord_status: "online",
  activities: [{ type: 0, name: "Test Game", details: "Rich presence" }, { type: 4, name: "Custom", state: "Custom fixture status" }],
  spotify: { song: "Test song", artist: "Test artist", album_art_url: "" },
};

test("uses REST and recovers a disconnected WebSocket without showing false offline data", async ({ page }) => {
  let recovering = false;
  let subscribed: WebSocketRoute | undefined;
  let retry: WebSocketRoute | undefined;
  await page.route("https://api.lanyard.rest/v1/users/*", (route) => {
    return recovering
      ? route.fulfill({ status: 503, body: "Unavailable" })
      : route.fulfill({ json: { success: true, data: offline } });
  });
  await page.routeWebSocket("wss://api.lanyard.rest/socket", (socket) => {
    socket.send(JSON.stringify({ op: 1, d: { heartbeat_interval: 1000 } }));
    socket.onMessage((value) => {
      const message = JSON.parse(String(value));
      if (message.op !== 2) return;
      expect(message.d.subscribe_to_id).toBe(user.id);
      if (recovering) retry = socket;
      else subscribed = socket;
    });
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(base);
  const about = page.locator("#about");
  await expect(about.getByText("Offline", { exact: true })).toBeVisible();
  await expect.poll(() => Boolean(subscribed)).toBe(true);
  await subscribed!.send(JSON.stringify({ op: 0, t: "INIT_STATE", d: offline }));
  await subscribed!.send(JSON.stringify({ op: 0, t: "PRESENCE_UPDATE", d: { ...offline, discord_status: "idle" } }));
  await expect(about.getByText("Idle", { exact: true })).toBeVisible();
  recovering = true;
  await subscribed!.close({ code: 1011 });
  await expect(about.getByText("Connection interrupted. Reconnecting…")).toBeVisible();
  await expect.poll(() => Boolean(retry)).toBe(true);
  await retry!.send(JSON.stringify({ op: 0, t: "INIT_STATE", d: live }));
  await expect(about.getByText("Online", { exact: true })).toBeVisible();
  await expect(about.getByText("Playing Test Game")).toBeVisible();
  await expect(about.getByText("Custom fixture status")).toBeVisible();
  await expect(about.getByText("Test song")).toBeVisible();
  const island = page.locator(".dynamic-island");
  await island.getByRole("button", { name: "Online" }).click();
  await expect(island.getByText("Test song")).toBeVisible();
});

test("plays a fixture track and copies configured contact information", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
  await page.route("https://api.lanyard.rest/v1/users/*", (route) => route.fulfill({ status: 503 }));
  await page.routeWebSocket("wss://api.lanyard.rest/socket", (socket) => socket.close());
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
