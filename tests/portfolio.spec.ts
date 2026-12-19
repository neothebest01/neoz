import { expect, test, type Page } from "@playwright/test";

async function preferEnglish(page: Page) {
  await page.addInitScript(() => {
    if (!localStorage.getItem("neoz.locale")) localStorage.setItem("neoz.locale", "en");
  });
}

test("renders Vietnamese by default, with metadata and a working motion-safe fallback", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Chào, mình là\s*Neo\./);
  await expect(page.getByRole("heading", { name: "Thông tin", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Đang làm gì?" })).toBeVisible();
  await expect(page.locator("#about .skills-panel")).toContainText("C++");
  await expect(page.locator("#about .goals-panel")).toContainText("full-stack developer");
  await expect(page.locator(".hero-ticker-group").first()).toContainText("ネオズ");
  await expect(page.locator(".hero-ticker-track")).toHaveCSS("animation-name", "none");
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "vi_VN");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://neoz.lol");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
  await expect(page.locator(".radiant-still-crystal")).toBeVisible();
  await expect(page.locator(".radiant-core img")).toHaveCount(0);
  await expect(page.locator(".radiant-core canvas")).toHaveCount(0);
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
  await expect(page.locator("#about").getByRole("heading", { name: "Trạng thái Discord" })).toHaveCount(0);
  const player = page.getByRole("complementary", { name: "Trình phát nhạc" });
  await expect(player.getByRole("button", { name: "Phát", exact: true })).toBeVisible();
  expect((await page.request.get("/robots.txt")).ok()).toBeTruthy();
  expect(await (await page.request.get("/sitemap.xml")).text()).toContain("https://neoz.lol");
  expect((await page.request.get("/images/social.webp")).ok()).toBeTruthy();
  expect(await (await page.request.get("/logo.svg")).text()).toContain("<title>ネオズ</title>");
  expect(errors).toEqual([]);
});

test("keeps the loader visible until the initial page assets settle", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  let releaseLogo!: () => void;
  const pendingLogo = new Promise<void>((resolve) => { releaseLogo = resolve; });
  await page.route("**/logo.svg", async (route) => {
    await pendingLogo;
    await route.abort();
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const loader = page.locator(".site-loader");
  try {
    await expect(loader).toHaveAttribute("data-ready", "false");
    await expect(loader).toBeVisible();
    // The old fixed-duration animation had already disappeared at this point.
    await page.waitForTimeout(1200);
    await expect(loader).toBeVisible();
  } finally {
    releaseLogo();
  }
  await expect(loader).toHaveAttribute("data-ready", "true");
  await expect(loader).toBeHidden();
});

test("repeats hero role typing after showing the complete line", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".portfolio")).toHaveAttribute("data-still", "false");

  const letters = page.locator(".hero-role-letter");
  const firstLetter = await letters.first().elementHandle();
  const allVisible = () => letters.evaluateAll((nodes) => nodes.length > 0 && nodes.every((node) => {
    const style = getComputedStyle(node);
    return style.visibility === "visible" && style.opacity === "1";
  }));

  await expect.poll(allVisible, { timeout: 10_000 }).toBe(true);
  await expect.poll(() => firstLetter.evaluate((node) => node.isConnected), { timeout: 10_000 }).toBe(false);
  await expect.poll(allVisible, { timeout: 10_000 }).toBe(true);
  await firstLetter.dispose();
});

test("keeps the About player inline and stops playing when leaving the homepage", async ({ page }) => {
  await preferEnglish(page);
  await page.setViewportSize({ width: 320, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#about");

  const player = page.locator("#about").getByRole("complementary", { name: "Music player" });
  await expect(player.getByRole("heading", { name: "Music I listen to" })).toBeVisible();
  await expect(player).toHaveCSS("position", "static");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const audio = await player.locator("audio").elementHandle();
  expect(await audio.evaluate((node) => (node as HTMLAudioElement).paused)).toBe(true);

  await player.getByRole("button", { name: "Play", exact: true }).click();
  await expect(player.getByRole("button", { name: "Pause", exact: true })).toBeVisible();
  await player.getByRole("button", { name: /Có Em Chờ/ }).click();
  const progress = player.getByRole("slider", { name: "Playback progress" });
  await expect(progress).toBeEnabled();
  await progress.press("PageUp");
  await expect.poll(() => audio.evaluate((node) => (node as HTMLAudioElement).currentTime)).toBeGreaterThan(2);
  await expect(player.getByRole("button", { name: "Next track", exact: true })).toHaveCount(0);
  await expect(player.getByRole("button", { name: "Previous track", exact: true })).toHaveCount(0);

  const volume = player.getByRole("slider", { name: "Volume" });
  await volume.press("ArrowLeft");
  await expect(volume).toHaveValue("0.64");
  await player.getByRole("button", { name: "Mute", exact: true }).click();
  await expect(player.getByRole("button", { name: "Unmute", exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Tiếng Việt" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.locator("#about").getByRole("heading", { name: "Nhạc mình nghe" })).toBeVisible();
  const projects = page.locator("#projects");
  await projects.scrollIntoViewIfNeeded();
  await expect(page.locator("#about .music-player")).not.toBeInViewport();
  expect(await audio.evaluate((node) => (node as HTMLAudioElement).paused)).toBe(false);

  await projects.getByRole("link", { name: "Xem chi tiết" }).first().click();
  await expect(page).toHaveURL(/\/projects\/axo$/);
  expect(await audio.evaluate((node) => (node as HTMLAudioElement).paused)).toBe(true);
});

test("shows updated contacts and opens localized project detail pages", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "/images/logo.png");
  await expect(page.getByRole("heading", { name: "Kỹ năng lập trình" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Mục tiêu cá nhân" })).toBeVisible();

  const contacts = page.locator("#contact");
  await expect(contacts.getByRole("link", { name: "Email" })).toHaveAttribute("href", "mailto:otachienti169@gmail.com");
  await expect(contacts.getByRole("link", { name: "Điện thoại" })).toHaveAttribute("href", "tel:+84338760751");

  const axo = page.locator("#projects article").filter({ has: page.getByRole("heading", { name: "Axo", exact: true }) });
  await expect(axo.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/neothebest01/axo");
  await axo.getByRole("link", { name: "Xem chi tiết" }).click();
  await expect(page).toHaveURL(/\/projects\/axo$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Axo");
  await expect(page.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/neothebest01/axo");

  await expect(page.getByRole("heading", { name: "Tổng quan" })).toBeVisible();
  await page.getByRole("button", { name: "English" }).click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  await page.getByRole("link", { name: "All projects" }).click();
  await expect(page).toHaveURL(/\/#projects$/);
  const neoz = page.locator("#projects article").filter({ has: page.getByRole("heading", { name: "neoz.lol", exact: true }) });
  await neoz.getByRole("link", { name: "View details" }).click();
  await expect(page).toHaveURL(/\/projects\/neoz$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("neoz.lol");
  await expect(page.getByText("In development", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("locks the menu, restores focus, jumps to sections and persists preferences", async ({ page }) => {
  await preferEnglish(page);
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
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(backToTop).toBeHidden();
});

test("returns to the root URL from the desktop Home link and logo", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#projects");

  const home = page.locator(".header-nav").getByRole("link", { name: "Trang chủ" });
  const logo = page.locator(".site-header .brand");
  await expect(home).toHaveAttribute("href", "/");
  await expect(logo).toHaveAttribute("href", "/");
  await home.click();
  await expect(page).toHaveURL(/\/$/);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(home).toHaveAttribute("aria-current", "location");

  await page.getByRole("navigation", { name: "Điều hướng" }).getByRole("link", { name: "Giới thiệu" }).click();
  await expect(page).toHaveURL(/#about$/);
  await logo.click();
  await expect(page).toHaveURL(/\/$/);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
});

test("scrolls to each section from the mobile menu after loading #home", async ({ page }) => {
  await preferEnglish(page);
  await page.setViewportSize({ width: 390, height: 800 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#home");

  const open = page.getByRole("button", { name: "Open menu" });
  const dialog = page.getByRole("dialog");
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);

  for (const section of ["about", "projects", "contact"]) {
    await open.click();
    await dialog.locator('a[href="#' + section + '"]').click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(new RegExp('#' + section + '$'));
    await expect(page.locator('#' + section + '-heading')).toBeFocused();
    await expect(page.locator('#' + section)).toBeInViewport();
  }

  await open.click();
  const home = dialog.getByRole("link", { name: /home/i });
  await expect(home).toHaveAttribute("href", "/");
  await home.click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/$/);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test("shows four header links on desktop and tablet, and a hamburger on mobile", async ({ page }) => {
  await preferEnglish(page);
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
  await page.evaluate(async () => {
    await document.fonts.ready;
    window.scrollTo(0, 420);
  });
  const trigger = page.getByRole("button", { name: "Mở menu" });
  const dialog = page.getByRole("dialog");
  await trigger.tap();
  await expect(dialog).toBeVisible();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("button", { name: "Đóng menu" })).toBeFocused();
  await page.touchscreen.tap(10, 120);
  await expect(dialog).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(420);
  await trigger.tap();
  await dialog.getByRole("link", { name: /dự án/i }).tap();
  await expect(page).toHaveURL(/#projects$/);
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("heading", { name: "Dự án tiêu biểu." })).toBeFocused();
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
  await expect(page.locator(".radiant-still-crystal")).toBeVisible();
  await expect(page.locator(".radiant-core canvas")).toHaveCount(0);
  await expect(page.locator(".radiant-control")).toHaveCount(0);
});

test("responds to hover, drag and pulse before falling back after context loss", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "The active-scene test uses Chromium’s SwiftShader.");
  await page.goto("/");
  const shaderErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" && /shader|THREE\.WebGL/i.test(message.text())) shaderErrors.push(message.text());
  });
  await expect(page.locator('[data-graphics="active"]')).toBeVisible();
  const control = page.locator(".radiant-control");
  const graphics = page.locator(".radiant-canvas");
  await control.hover();
  await expect(graphics).toHaveAttribute("data-phase", "HOVER");
  const box = await control.boundingBox();
  if (!box) throw new Error("Radiant Core control is missing");
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .69, box.y + box.height * .39, { steps: 6 });
  await expect(graphics).toHaveAttribute("data-phase", "DRAG");
  await page.mouse.up();
  await control.click();
  await expect(graphics).toHaveAttribute("data-phase", "PULSE");
  await expect(graphics).toHaveAttribute("data-phase", "RECOVERY");
  await page.mouse.move(0, 0);
  await expect(graphics).toHaveAttribute("data-phase", "IDLE");
  await expect(page.locator(".hero-ticker-track")).toHaveCSS("animation-name", "hero-ticker-left");
  await expect(page.locator(".radiant-core img")).toHaveCount(0);
  await page.locator(".radiant-core canvas").evaluate((canvas: HTMLCanvasElement) => {
    canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
  });
  await expect(page.locator(".radiant-core canvas")).toHaveCount(0);
  await expect(page.locator(".radiant-still-crystal")).toBeVisible();
  expect(shaderErrors).toEqual([]);
});
