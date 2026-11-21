import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";
import { buildBrowserE2EEnv } from "./browser-e2e-env.mjs";

// Local, DB-free production build only. Build first using test:e2e's safe environment.
const label = process.argv[2];
if (!/^(baseline|after)$/.test(label ?? "")) {
  throw new Error("Usage: node scripts/measure-login-performance.mjs baseline|after");
}
const env = buildBrowserE2EEnv({ ...process.env, E2E_PORT: "3102", E2E_BASE_URL: "http://127.0.0.1:3102" });
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", env.E2E_PORT], { env, stdio: "ignore" });
let browser;
try {
  await mkdir("scratch", { recursive: true });
  let ready = false;
  for (let attempt = 0; attempt < 120; attempt++) {
    try {
      if ((await fetch(`${env.E2E_BASE_URL}/login`)).ok) { ready = true; break; }
    } catch { /* Wait for the owned server. */ }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  if (!ready) throw new Error("Local measurement server did not start.");
  browser = await chromium.launch();
  const samples = [];
  for (let index = 0; index < 5; index++) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.addInitScript(() => {
      window.loginMetrics = { lcp: 0, cls: 0, longTasks: 0 };
      new PerformanceObserver((list) => { for (const entry of list.getEntries()) window.loginMetrics.lcp = entry.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => { for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.loginMetrics.cls += entry.value; }).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((list) => { for (const entry of list.getEntries()) window.loginMetrics.longTasks += entry.duration; }).observe({ type: "longtask", buffered: true });
    });
    await page.goto(`${env.E2E_BASE_URL}/login`);
    await page.getByLabel("Email", { exact: true }).fill("measurement@example.invalid");
    await page.waitForTimeout(2000);
    samples.push(await page.evaluate(() => ({
      ...window.loginMetrics,
      fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime,
      jsBytes: performance.getEntriesByType("resource").filter((entry) => entry.initiatorType === "script").reduce((sum, entry) => sum + entry.encodedBodySize, 0),
      cssBytes: performance.getEntriesByType("resource").filter((entry) => entry.name.includes(".css")).reduce((sum, entry) => sum + entry.encodedBodySize, 0),
    })));
    if (index === 0) await page.screenshot({ path: `scratch/wave-login-${label}.png`, fullPage: true });
    await context.close();
  }
  const medians = Object.fromEntries(Object.keys(samples[0]).map((key) => [key, samples.map((sample) => sample[key]).sort((a, b) => a - b)[2]]));
  const steadyContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const steadyPage = await steadyContext.newPage();
  const steadyCdp = await steadyContext.newCDPSession(steadyPage);
  await steadyCdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await steadyPage.goto(`${env.E2E_BASE_URL}/login`);
  await steadyPage.waitForTimeout(1500);
  const steadyAnimation = await steadyPage.evaluate(() => new Promise((resolve) => {
    let longTasksMs = 0;
    const observer = new PerformanceObserver((list) => { for (const entry of list.getEntries()) longTasksMs += entry.duration; });
    observer.observe({ type: "longtask" });
    const frames = [];
    const start = performance.now();
    let previous = start;
    function frame(now) {
      frames.push(now - previous);
      previous = now;
      if (now - start < 3000) { requestAnimationFrame(frame); return; }
      observer.disconnect();
      frames.sort((a, b) => a - b);
      resolve({ durationMs: now - start, frames: frames.length, frameP95Ms: frames[Math.floor(frames.length * 0.95)], longTasksMs });
    }
    requestAnimationFrame(frame);
  }));
  await steadyContext.close();
  const result = { label, conditions: "Chromium, local production server, 1440x900, 4x CPU slowdown, no network throttle, five fresh contexts, 2-second observation after form interaction; separate 3-second steady animation sample", samples, medians, steadyAnimation };
  await mkdir("scratch", { recursive: true });
  await writeFile(path.join("scratch", `wave-login-performance-${label}.json`), `${JSON.stringify(result, null, 2)}\n`);
  console.log(JSON.stringify(result, null, 2));
} finally {
  await browser?.close();
  server.kill();
}
