/**
 * P-08 a11y-pass — dev-only axe-core sweep (design doc §8 P5 / Gate G5:
 * "axe: 0 critical/serious"). Not part of the CI-required suite pin in §5
 * (the plan pins RUNTIME deps only, §4.6); @axe-core/playwright is a
 * devDependency added for this pass — see the P-08 report for the recorded
 * deviation. Safe to keep running in CI as an extra QA signal.
 *
 * Coverage: home (/) + two representative pages (one landing page with a
 * pre-filled tool instance, one pure-content landing page with a data table)
 * at desktop (1280px) and mobile (375px) viewports, each in light and dark
 * mode (dark mode toggled by adding the `.dark` class to <html>, mirroring
 * ThemeToggle.astro's own mechanism).
 */
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const PAGES = ["/", "/27-inch-monitor-dimensions/", "/monitor-size-comparison/"];
const VIEWPORTS = [
  { name: "desktop", width: 1280, height: 900 },
  { name: "mobile", width: 375, height: 812 },
];
const THEMES = ["light", "dark"] as const;

async function setTheme(page: import("@playwright/test").Page, theme: "light" | "dark") {
  await page.evaluate((t) => {
    document.documentElement.classList.toggle("dark", t === "dark");
  }, theme);
}

for (const path of PAGES) {
  for (const viewport of VIEWPORTS) {
    for (const theme of THEMES) {
      test(`axe: ${path} @ ${viewport.name} (${theme})`, async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto(path);
        await setTheme(page, theme);
        // Let dark-mode-dependent styles (color-mix, focus rings) settle.
        await page.waitForTimeout(50);

        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();

        const critical = results.violations.filter((v) => v.impact === "critical");
        const serious = results.violations.filter((v) => v.impact === "serious");

        const describe = (v: (typeof results.violations)[number]) =>
          `${v.id} (${v.impact}): ${v.help} — ${v.nodes.length} node(s): ${v.nodes
            .slice(0, 3)
            .map((n) => n.target.join(" "))
            .join(" | ")}`;

        expect(
          [...critical, ...serious].map(describe),
          `critical/serious axe violations on ${path} @ ${viewport.name} (${theme})`,
        ).toEqual([]);
      });
    }
  }
}
