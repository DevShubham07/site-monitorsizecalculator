import { test, expect } from "@playwright/test";

/**
 * P5 tool-flow suite for the Monitor Size Calculator (spec.md §3 F-01…F-13,
 * §10 acceptance checklist). Extends tests/smoke.spec.ts + tests/math.spec.ts.
 * Selectors are the real `msc-*` ids/classes from
 * src/components/SizeCalculator.astro — no guessed selectors.
 * No sleeps: all waits are web-first `expect(...).toHaveText/toBeVisible` etc.
 */

test.describe("F-04/F-05/F-01 — default render (27in, 16:9)", () => {
  test("default outputs match spec §10 exact values", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#msc-diagonal")).toHaveValue("27");
    await expect(page.locator("#msc-width")).toHaveText("23.53 in / 59.77 cm");
    await expect(page.locator("#msc-height")).toHaveText("13.24 in / 33.62 cm");
    await expect(page.locator("#msc-area")).toHaveText("311.50 sq in / 2009.68 cm²");
    await expect(page.locator("#msc-ppi")).toHaveText("enter a resolution");
  });
});

test.describe("F-11 — live recalculation", () => {
  test("changing diagonal 27 -> 32 updates outputs without reload", async ({ page }) => {
    await page.goto("/");
    const diagonal = page.locator("#msc-diagonal");
    await diagonal.fill("32");
    await expect(page.locator("#msc-width")).toHaveText("27.89 in / 70.84 cm");
    await expect(page.locator("#msc-height")).toHaveText("15.69 in / 39.85 cm");
  });
});

test.describe("F-06 — PPI flow", () => {
  test("2560x1440 at 27in -> 108.79 PPI", async ({ page }) => {
    await page.goto("/");
    await page.locator("#msc-res-w").fill("2560");
    await page.locator("#msc-res-h").fill("1440");
    await expect(page.locator("#msc-ppi")).toHaveText("108.79 PPI");
  });
});

test.describe("F-08 — validation errors", () => {
  test("diagonal 0 -> exact error string, aria-invalid set, dash outputs", async ({ page }) => {
    await page.goto("/");
    const diagonal = page.locator("#msc-diagonal");
    await diagonal.fill("0");
    const message = page.locator("#msc-message");
    await expect(message).toHaveText("Enter a positive diagonal");
    await expect(message).toHaveClass(/msc-message--error/);
    await expect(diagonal).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#msc-width")).toHaveText("—");
    await expect(page.locator("#msc-height")).toHaveText("—");
    await expect(page.locator("#msc-area")).toHaveText("—");
    await expect(page.locator("#msc-ppi")).toHaveText("—");
  });

  test("custom ratio H=0 -> exact error string", async ({ page }) => {
    await page.goto("/");
    await page.locator("#msc-ratio").selectOption("custom");
    await page.locator("#msc-custom-w").fill("16");
    const customH = page.locator("#msc-custom-h");
    await customH.fill("0");
    const message = page.locator("#msc-message");
    await expect(message).toHaveText("Both ratio values must be greater than 0");
    await expect(message).toHaveClass(/msc-message--error/);
    await expect(customH).toHaveAttribute("aria-invalid", "true");
  });
});

test.describe("F-09 — absurd-value warning boundary", () => {
  test("diagonal 250 -> warning shown AND width still computes (217.89 in)", async ({ page }) => {
    await page.goto("/");
    await page.locator("#msc-diagonal").fill("250");
    const message = page.locator("#msc-message");
    await expect(message).toHaveText("Unusually large for a monitor — double-check your input.");
    await expect(message).toHaveClass(/msc-message--warning/);
    await expect(page.locator("#msc-width")).toHaveText("217.89 in / 553.45 cm");
  });
});

test.describe("F-01 — unit toggle (converted, not relabelled)", () => {
  test("34 in switched to cm mode shows 86.36 (converted value)", async ({ page }) => {
    await page.goto("/");
    await page.locator("#msc-diagonal").fill("34");
    await page.locator("#msc-unit-cm").click();
    await expect(page.locator("#msc-diagonal")).toHaveValue("86.36");
    await expect(page.locator("#msc-unit-cm")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#msc-unit-in")).toHaveAttribute("aria-pressed", "false");
  });
});

test.describe("F-07 — comparison-table highlight", () => {
  test("27in + 16:9 highlights the 27-inch row; 32 moves the highlight", async ({ page }) => {
    await page.goto("/");
    const row27 = page.locator('.msc-row[data-diagonal="27"][data-ratio="16:9"]');
    const row32 = page.locator('.msc-row[data-diagonal="32"][data-ratio="16:9"]');
    await expect(row27).toHaveClass(/msc-row--match/);
    await expect(row32).not.toHaveClass(/msc-row--match/);

    await page.locator("#msc-diagonal").fill("32");
    await expect(row32).toHaveClass(/msc-row--match/);
    await expect(row27).not.toHaveClass(/msc-row--match/);
  });
});

test.describe("F-10 — persistence", () => {
  test("cm unit + 21:9 preset persist across reload", async ({ page }) => {
    await page.goto("/");
    await page.locator("#msc-unit-cm").click();
    await page.locator("#msc-ratio").selectOption("21:9");
    await expect(page.locator("#msc-unit-cm")).toHaveAttribute("aria-pressed", "true");

    await page.reload();

    await expect(page.locator("#msc-unit-cm")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#msc-unit-in")).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("#msc-ratio")).toHaveValue("21:9");
  });
});

test.describe("F-13 — mobile viewport", () => {
  test("tool renders at 375px without horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await expect(page.locator("#msc-calculator")).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
  });
});
