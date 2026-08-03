import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("ready workflow is accessible and free of layout overflow", async ({ page }, testInfo) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Modernize the handoff, not the clinical decision" })).toBeVisible();
  const scan = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(scan.violations).toEqual([]);
  const overflow = await page.evaluate(() => ({ body: document.body.scrollWidth, viewport: document.documentElement.clientWidth }));
  expect(overflow.body).toBeLessThanOrEqual(overflow.viewport + 1);
  await page.screenshot({ path: `docs/screenshots/${testInfo.project.name}-brief.png`, fullPage: true });
});

test("all eight states render intentional feedback", async ({ page }) => {
  await page.goto("/");
  for (const state of ["empty", "loading", "blocked", "failed", "recovery", "superseded", "UNKNOWN"]) {
    await page.getByRole("button", { name: state, exact: true }).click();
    await expect(page.locator(".state-boundary")).toBeVisible();
    const scan = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(scan.violations, `${state} state has accessibility violations`).toEqual([]);
    const overflow = await page.evaluate(() => document.body.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `${state} state has horizontal overflow`).toBeLessThanOrEqual(1);
    if (state === "failed") {
      await expect(page.getByRole("link", { name: "Open failure receipt" })).toHaveAttribute("href", "/proof");
    } else {
      await page.locator(".state-boundary button").click();
      await expect(page.locator(".state-boundary")).toHaveCount(0);
    }
  }
  await page.getByRole("button", { name: "ready", exact: true }).click();
  await expect(page.locator(".state-boundary")).toHaveCount(0);
});

test("every surface is keyboard-operable and contains its governed ready state", async ({ page }, testInfo) => {
  await page.goto("/");
  const expected: [string, string][] = [["Discovery evidence", "Facts, hypotheses, assumptions, and unknowns stay separate"], ["Current-state map", "The boundary is the product"], ["Strategy & roadmap", "Choose the most learnable reversible move"], ["Modernization lab", "Deterministic core. Replaceable suggestion edge."], ["Cross-functional review", "Agreement is not flattened into a green check"], ["Outcome model", "A metric is not defined until every join is visible"], ["Release & recovery", "A hold can be the correct release decision"]];
  for (const [surface, heading] of expected) {
    const navigation = page.getByRole("navigation", { name: testInfo.project.name === "mobile" ? "Product workflow mobile" : "Product workflow", exact: true });
    await navigation.getByRole("button", { name: new RegExp(`${surface.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`) }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    const scan = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(scan.violations, `${surface} has accessibility violations`).toEqual([]);
    const overflow = await page.evaluate(() => document.body.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `${surface} has horizontal overflow`).toBeLessThanOrEqual(1);
    const slug = surface === "Modernization lab" ? "modernization" : surface === "Release & recovery" ? "release" : surface.toLowerCase().replace(/[^a-z]+/g, "-").replace(/(^-|-$)/g, "");
    await page.screenshot({ path: `docs/screenshots/${testInfo.project.name}-${slug}.png`, fullPage: true });
  }
});

test("internal links resolve", async ({ page }) => {
  await page.goto("/");
  const links = await page.locator("a[href^='/']").evaluateAll((items) => items.map((item) => (item as HTMLAnchorElement).getAttribute("href")!));
  expect(links.length).toBeGreaterThan(0);
  for (const href of [...new Set(links)]) {
    const response = await page.request.get(href);
    expect(response.status(), `${href} did not resolve`).toBeLessThan(400);
  }
});
