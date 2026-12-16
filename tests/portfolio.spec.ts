import { expect, test } from "@playwright/test";

test("renders English content, metadata and a working motion-safe fallback", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Hi, I’mNeo\./);
  await expect(page.getByRole("heading", { name: "What I’m working on" })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://neoz.lol");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
  await expect(page.locator(".black-hole-still")).toBeVisible();
  await expect(page.locator(".black-hole-still")).toHaveAttribute("src", "/images/black-hole.svg");
  await expect.poll(() => page.locator(".black-hole-still").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator(".black-hole canvas")).toHaveCount(0);
  const contacts = page.locator("#contact");
  await expect(contacts.getByRole("link", { name: "Facebook" })).toHaveAttribute(
    "href", "https://www.facebook.com/share/1RpNcWCLo3/",
  );
  await expect(contacts.getByRole("link", { name: "GitHub" })).toHaveAttribute(
    "href", "https://github.com/neothebest01",
  );
  await expect(contacts.getByRole("link", { name: "Discord" })).toHaveAttribute(
    "href", "https://discord.gg/cMCF2aNj",
  );
  await expect(page.getByRole("heading", { name: "Discord presence" })).toHaveCount(0);
  const player = page.getByRole("complementary", { name: "Music player" });
  await expect(player.getByRole("button", { name: "Play", exact: true })).toBeVisible();
  expect((await page.request.get("/robots.txt")).ok()).toBeTruthy();
  expect(await (await page.request.get("/sitemap.xml")).text()).toContain("https://neoz.lol");
  expect((await page.request.get("/images/social.webp")).ok()).toBeTruthy();
  expect(await (await page.request.get("/logo.svg")).text()).toContain("<title>ネオズ</title>");
  expect(errors).toEqual([]);
});

test("locks the menu, restores focus, jumps to sections and persists preferences", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const open = page.getByRole("button", { name: "Open menu" });
  const close = page.getByRole("button", { name: "Close menu" });
  const dialog = page.getByRole("dialog");
  await expect(page.getByRole("link", { name: "Back to top" })).toBeHidden();
  await open.focus();
  await page.keyboard.press("Enter");
  await expect(close).toBeFocused();
  await expect(dialog.getByRole("link", { name: /home/i })).toHaveAttribute("aria-current", "location");
  await expect(page.locator("body")).toHaveClass(/menu-open/);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();
  await open.click();
  await page.mouse.click(10, 130);
  await expect(dialog).toBeHidden();
  await open.click();
  await dialog.getByRole("link", { name: /projects/i }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.getByRole("heading", { name: "Selected projects." })).toBeFocused();
  await open.click();
  await expect(dialog.getByRole("link", { name: /projects/i })).toHaveAttribute("aria-current", "location");
  await dialog.getByRole("checkbox", { name: "Performance mode" }).check();
  await dialog.getByRole("button", { name: "Tiếng Việt" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Dự án tiêu biểu." })).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(24);
  await page.getByRole("button", { name: "Mở menu" }).click();
  await expect(page.getByRole("checkbox", { name: "Chế độ hiệu năng" })).toBeChecked();
  await page.keyboard.press("Escape");
  const backToTop = page.getByRole("link", { name: "Về đầu trang" });
  await expect(backToTop).toHaveCSS("position", "fixed");
  await expect(backToTop).toHaveCSS("border-radius", "50%");
  await backToTop.click();
  await expect(page).toHaveURL(/#home$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(backToTop).toBeHidden();
});

test("shows four header links on desktop and tablet, and a hamburger on mobile", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const header = page.locator(".site-header");
  const nav = header.getByRole("navigation", { name: "Navigation" });
  const open = header.getByRole("button", { name: "Open menu" });
  const dialog = page.getByRole("dialog");
  for (const width of [1440, 850, 681, 680, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    expect(await page.locator("html").evaluate((html) => html.scrollWidth - html.clientWidth)).toBeLessThanOrEqual(0);
    if (width > 680) {
      await expect(open).toBeHidden();
      await expect(nav.getByRole("link")).toHaveText(["Home", "About", "Projects", "Contact"]);
      await nav.getByRole("link", { name: "Projects" }).click();
      await expect(page).toHaveURL(/#projects$/);
      await expect(nav.getByRole("link", { name: "Projects" })).toHaveAttribute("aria-current", "location");
      await expect(page.getByRole("heading", { name: "Selected projects." })).toBeFocused();
      await expect(page.getByRole("checkbox", { name: "Performance mode" })).toBeVisible();
    } else {
      await expect(nav).toBeHidden();
      await open.click();
      expect((await dialog.boundingBox())?.width).toBeCloseTo(width * 0.85, 0);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }
  }

  await open.click();
  await page.setViewportSize({ width: 850, height: 800 });
  await expect(dialog).toBeHidden();
  await expect(page.locator("body")).not.toHaveClass(/menu-open/);
  await expect(nav.getByRole("link", { name: "Home" })).toBeFocused();
  await page.getByRole("button", { name: "Tiếng Việt" }).click();
  await page.setViewportSize({ width: 681, height: 800 });
  await expect(header.getByRole("navigation", { name: "Điều hướng" }).getByRole("link")).toHaveText(["Trang chủ", "Giới thiệu", "Dự án", "Liên hệ"]);
  expect(await page.locator("html").evaluate((html) => html.scrollWidth - html.clientWidth)).toBeLessThanOrEqual(0);
});

test("opens the mobile menu with touch when native modal support is unavailable", async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 800 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  await page.addInitScript(() => {
    Object.defineProperty(HTMLDialogElement.prototype, "showModal", { value: undefined });
  });
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, 420));
  const trigger = page.getByRole("button", { name: "Open menu" });
  const dialog = page.getByRole("dialog");
  await trigger.tap();
  await expect(dialog).toBeVisible();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("button", { name: "Close menu" })).toBeFocused();
  await page.touchscreen.tap(10, 120);
  await expect(dialog).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(420);
  await trigger.tap();
  await dialog.getByRole("link", { name: /projects/i }).tap();
  await expect(page).toHaveURL(/#projects$/);
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("heading", { name: "Selected projects." })).toBeFocused();
  await page.close();
});

test("falls back when a graphics context cannot be created", async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: unknown) {
      if (type.includes("webgl")) return null;
      return Reflect.apply(getContext, this, [type, options]);
    } as typeof getContext;
  });
  await page.goto("/");
  await expect(page.locator(".portfolio")).toHaveAttribute("data-still", "false");
  await expect(page.locator(".black-hole-still")).toBeVisible();
  await expect(page.locator(".black-hole canvas")).toHaveCount(0);
});

test("renders the interactive scene and falls back after context loss", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "The active-scene test uses Chromium’s SwiftShader.");
  await page.goto("/");
  const shaderErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" && /shader|THREE\.WebGL/i.test(message.text())) shaderErrors.push(message.text());
  });
  await expect(page.locator('[data-graphics="active"]')).toBeVisible();
  await expect(page.locator(".black-hole img")).toHaveAttribute("src", "/images/black-hole.svg");
  await page.locator(".black-hole canvas").evaluate((canvas: HTMLCanvasElement) => {
    canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
  });
  await expect(page.locator(".black-hole canvas")).toHaveCount(0);
  await expect(page.locator(".black-hole-still")).toBeVisible();
  expect(shaderErrors).toEqual([]);
});
