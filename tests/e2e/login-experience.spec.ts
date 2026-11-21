import { expect, test, type Page } from "@playwright/test";
import { createRequire } from "node:module";
import path from "node:path";

// Reuse axe-core already locked under eslint-plugin-jsx-a11y for local QA.
// No accessibility tooling is shipped to application users.
const qaRequire = createRequire(path.join(process.cwd(), "package.json"));

// All submissions are intercepted: these tests never create a session or touch a DB.
async function fillCredentials(page: Page) {
  await page.getByLabel("Email", { exact: true }).fill("  LOGIN.FIXTURE@example.invalid  ");
  await page.getByLabel("Password", { exact: true }).fill("local-fixture-password");
}

async function mockInvalidCredentials(page: Page) {
  await page.route("**/api/auth/sign-in/email", (route) => route.fulfill({
    status: 401,
    contentType: "application/json",
    body: JSON.stringify({ code: "INVALID_EMAIL_OR_PASSWORD", message: "Internal detail must never be shown" }),
  }));
}

test("preserves normalized submission, Enter, pending guard, and safe error mapping", async ({ page }) => {
  let submissions = 0;
  let finishRequest: () => void = () => {};
  const pending = new Promise<void>((resolve) => { finishRequest = resolve; });
  await page.route("**/api/auth/sign-in/email", async (route) => {
    submissions++;
    expect(route.request().method()).toBe("POST");
    expect(route.request().postDataJSON()).toMatchObject({ email: "login.fixture@example.invalid", password: "local-fixture-password" });
    await pending;
    await route.fulfill({ status: 401, contentType: "application/json", body: JSON.stringify({ code: "INVALID_EMAIL_OR_PASSWORD", message: "Internal detail must never be shown" }) });
  });
  await page.goto("/login");
  await fillCredentials(page);
  await page.getByLabel("Password", { exact: true }).press("Enter");
  const submit = page.getByRole("button", { name: "Signing in..." });
  await expect(submit).toBeDisabled();
  await expect(page.locator("form")).toHaveAttribute("aria-busy", "true");
  await page.getByLabel("Password", { exact: true }).press("Enter");
  // Dispatching a second submit also exercises the synchronous ref guard.
  await page.locator("form").dispatchEvent("submit");
  expect(submissions).toBe(1);
  finishRequest();
  await expect(page.locator("form").getByRole("alert")).toHaveText("Invalid email or password.");
  await expect(page.getByText("Internal detail must never be shown")).toHaveCount(0);
  await expect(page.getByLabel("Email", { exact: true })).toHaveAttribute("aria-describedby", "login-error");
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeEnabled();
  await expect(page).toHaveURL(/\/login$/);
});

test("maps a network failure to the existing temporary error and permits retry", async ({ page }) => {
  await page.route("**/api/auth/sign-in/email", (route) => route.abort("failed"));
  await page.goto("/login");
  await fillCredentials(page);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.locator("form").getByRole("alert")).toHaveText("Unable to sign in right now. Please try again.");
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeEnabled();
});

test("follows the existing dashboard redirect after a mocked successful response", async ({ page }) => {
  await page.route("**/api/auth/sign-in/email", (route) => route.fulfill({
    status: 200, contentType: "application/json", body: JSON.stringify({ redirect: false, user: { id: "local-fixture" } }),
  }));
  // A fixture document verifies client navigation without impersonating a real session.
  await page.route("**/dashboard**", (route) => route.fulfill({
    contentType: "text/html", body: "<!doctype html><html lang='en'><title>Local redirect fixture</title><h1>Local dashboard fixture</h1></html>",
  }));
  await page.goto("/login?callbackUrl=https://example.invalid");
  await fillCredentials(page);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { name: "Local dashboard fixture" })).toBeVisible();
});

for (const [width, height] of [[320, 740], [375, 812], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
  test(`normal and error layouts at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mockInvalidCredentials(page);
    await page.goto("/login");
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeInViewport();
    const checkOverflow = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await checkOverflow();
    await page.screenshot({ path: testInfo.outputPath(`login-${width}-normal.png`), fullPage: true });
    await fillCredentials(page);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.locator("form").getByRole("alert")).toHaveText("Invalid email or password.");
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeInViewport();
    await checkOverflow();
    await page.screenshot({ path: testInfo.outputPath(`login-${width}-error.png`), fullPage: true });
  });
}

test("keyboard order, visible focus, accessible toggle, and minimum touch targets", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/login");
  await page.keyboard.press("Tab");
  const email = page.getByLabel("Email", { exact: true });
  await expect(email).toBeFocused();
  expect(await email.evaluate((element) => getComputedStyle(element).outlineStyle)).not.toBe("none");
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Password", { exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  const toggle = page.getByRole("button", { name: "Show password" });
  await expect(toggle).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page.getByRole("button", { name: "Hide password" })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeFocused();
  for (const control of [email, page.getByRole("button", { name: "Hide password" }), page.getByRole("button", { name: "Sign in", exact: true })]) {
    const box = await control.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
    expect(box?.width).toBeGreaterThanOrEqual(44);
  }
});

test("continuous motion is CSS-only, pausable, and removed by reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/login");
  await expect.poll(() => page.evaluate(() => document.getAnimations().filter((animation) => animation.effect?.getTiming().iterations === Infinity).length)).toBeGreaterThan(0);
  // Compare the rendered panel while waves move, after its short entrance ends.
  await page.waitForTimeout(800);
  const panelBounds = await page.getByRole("region", { name: "Welcome back" }).boundingBox();
  if (!panelBounds) throw new Error("Authentication panel has no layout bounds.");
  const initialPanel = await page.screenshot({ clip: panelBounds, animations: "allow" });
  await page.waitForTimeout(750);
  const laterPanel = await page.screenshot({ clip: panelBounds, animations: "allow" });
  expect(laterPanel.equals(initialPanel)).toBe(true);
  await page.getByRole("checkbox", { name: "Pause motion" }).check();
  expect(await page.evaluate(() => document.getAnimations().filter((animation) => animation.effect?.getTiming().iterations === Infinity).every((animation) => animation.playState === "paused"))).toBe(true);
  await page.getByRole("checkbox", { name: "Pause motion" }).uncheck();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);
  await expect(page.getByRole("checkbox", { name: "Pause motion" })).toBeHidden();
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("200% browser zoom equivalent and short mobile viewports remain scrollable", async ({ page }, testInfo) => {
  // A 1440x900 browser at 200% has a 720x450 CSS viewport.
  await page.setViewportSize({ width: 720, height: 450 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/login");
  await fillCredentials(page);
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Sign in", exact: true }).scrollIntoViewIfNeeded();
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("login-200-percent-equivalent.png"), fullPage: true });
});

for (const width of [320, 1440]) {
  test(`WCAG automated checks in normal and error states at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mockInvalidCredentials(page);
    await page.goto("/login");
    await page.addScriptTag({ path: qaRequire.resolve("axe-core/axe.min.js") });
    for (const state of ["normal", "error"]) {
      if (state === "error") {
        await fillCredentials(page);
        await page.getByRole("button", { name: "Sign in", exact: true }).click();
        await expect(page.locator("form").getByRole("alert")).toBeVisible();
      }
      const violations = await page.evaluate(async () => {
        // addScriptTag above installs axe on the browser's window.
        const { axe } = window as unknown as { axe: typeof import("axe-core") };
        const result = await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] } });
        return result.violations.map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map(({ target }) => target) }));
      });
      expect(violations, `${width}px ${state} accessibility violations`).toEqual([]);
    }
  });
}
