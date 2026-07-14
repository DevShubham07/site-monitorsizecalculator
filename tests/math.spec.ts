import { test, expect } from "@playwright/test";
import {
  dimensionsFromDiagonal,
  ppi,
  inToCm,
  roundHalfUp2,
} from "../src/lib/screen-math";

/**
 * Node-side unit tests (no `page` fixture — pure function assertions).
 * Every pair here is transcribed VERBATIM from spec.md §10 "Acceptance
 * checklist" — the binding G4 test oracle. Do not weaken or skip any pair
 * (design doc §7.1.7). Display rounding = 2 dp half-up (spec §4).
 */

function r2(v: number): number {
  return roundHalfUp2(v);
}

test.describe("F-04 — Width & height (in + cm)", () => {
  test("27in, 16:9 -> width 23.53in/59.77cm, height 13.24in/33.62cm", () => {
    const d = dimensionsFromDiagonal(27, 16, 9);
    expect(r2(d.widthIn)).toBe(23.53);
    expect(r2(d.widthCm)).toBe(59.77);
    expect(r2(d.heightIn)).toBe(13.24);
    expect(r2(d.heightCm)).toBe(33.62);
  });

  test("24in, 16:9 -> width 20.92in/53.13cm, height 11.77in/29.89cm", () => {
    const d = dimensionsFromDiagonal(24, 16, 9);
    expect(r2(d.widthIn)).toBe(20.92);
    expect(r2(d.widthCm)).toBe(53.13);
    expect(r2(d.heightIn)).toBe(11.77);
    expect(r2(d.heightCm)).toBe(29.89);
  });

  test("20in, 4:3 -> width 16.00in/40.64cm, height 12.00in/30.48cm (exact integer oracle)", () => {
    const d = dimensionsFromDiagonal(20, 4, 3);
    expect(r2(d.widthIn)).toBe(16);
    expect(r2(d.widthCm)).toBe(40.64);
    expect(r2(d.heightIn)).toBe(12);
    expect(r2(d.heightCm)).toBe(30.48);
  });
});

test.describe("F-04 (ultrawide/superwide coverage)", () => {
  test("34in, 21:9 -> width 31.25in/79.38cm, height 13.39in/34.02cm", () => {
    const d = dimensionsFromDiagonal(34, 21, 9);
    expect(r2(d.widthIn)).toBe(31.25);
    expect(r2(d.widthCm)).toBe(79.38);
    expect(r2(d.heightIn)).toBe(13.39);
    expect(r2(d.heightCm)).toBe(34.02);
  });

  test("49in, 32:9 -> width 47.17in/119.81cm, height 13.27in/33.70cm", () => {
    const d = dimensionsFromDiagonal(49, 32, 9);
    expect(r2(d.widthIn)).toBe(47.17);
    expect(r2(d.widthCm)).toBe(119.81);
    expect(r2(d.heightIn)).toBe(13.27);
    expect(r2(d.heightCm)).toBe(33.7);
  });

  test("32in, 16:9 -> width 27.89in/70.84cm, height 15.69in/39.85cm", () => {
    const d = dimensionsFromDiagonal(32, 16, 9);
    expect(r2(d.widthIn)).toBe(27.89);
    expect(r2(d.widthCm)).toBe(70.84);
    expect(r2(d.heightIn)).toBe(15.69);
    expect(r2(d.heightCm)).toBe(39.85);
  });
});

test.describe("F-05 — Screen area (sq in + cm²)", () => {
  test("27in, 16:9 -> 311.50 sq in / 2009.68 cm²", () => {
    const d = dimensionsFromDiagonal(27, 16, 9);
    expect(r2(d.areaSqIn)).toBe(311.5);
    expect(r2(d.areaSqCm)).toBe(2009.68);
  });

  test("24in, 16:9 -> 246.12 sq in / 1587.90 cm²", () => {
    const d = dimensionsFromDiagonal(24, 16, 9);
    expect(r2(d.areaSqIn)).toBe(246.12);
    expect(r2(d.areaSqCm)).toBe(1587.9);
  });

  test("34in, 21:9 -> 418.55 sq in / 2700.33 cm²", () => {
    const d = dimensionsFromDiagonal(34, 21, 9);
    expect(r2(d.areaSqIn)).toBe(418.55);
    expect(r2(d.areaSqCm)).toBe(2700.33);
  });
});

test.describe("F-06 — PPI (optional resolution)", () => {
  test("27in, 2560x1440 -> 108.79 PPI", () => {
    expect(r2(ppi(2560, 1440, 27))).toBe(108.79);
  });

  test("24in, 1920x1080 -> 91.79 PPI", () => {
    expect(r2(ppi(1920, 1080, 24))).toBe(91.79);
  });

  test("32in, 3840x2160 -> 137.68 PPI", () => {
    expect(r2(ppi(3840, 2160, 32))).toBe(137.68);
  });
});

test.describe("F-01 / F-04 — Unit conversion (diagonal in<->cm)", () => {
  test("27 in -> 68.58 cm", () => {
    expect(r2(inToCm(27))).toBe(68.58);
  });

  test("24 in -> 60.96 cm", () => {
    expect(r2(inToCm(24))).toBe(60.96);
  });

  test("32 in -> 81.28 cm", () => {
    expect(r2(inToCm(32))).toBe(81.28);
  });
});

test.describe("F-07 — Comparison table (computed rows, spot-check)", () => {
  test("21.5in, 16:9 -> 18.74 x 10.54 in (47.60 x 26.77 cm)", () => {
    const d = dimensionsFromDiagonal(21.5, 16, 9);
    expect(r2(d.widthIn)).toBe(18.74);
    expect(r2(d.heightIn)).toBe(10.54);
    expect(r2(d.widthCm)).toBe(47.6);
    expect(r2(d.heightCm)).toBe(26.77);
  });

  test("38in, 21:9 -> 34.93 x 14.97 in (88.72 x 38.02 cm)", () => {
    const d = dimensionsFromDiagonal(38, 21, 9);
    expect(r2(d.widthIn)).toBe(34.93);
    expect(r2(d.heightIn)).toBe(14.97);
    expect(r2(d.widthCm)).toBe(88.72);
    expect(r2(d.heightCm)).toBe(38.02);
  });

  test("49in, 32:9 -> 47.17 x 13.27 in (119.81 x 33.70 cm) (matches F-04 row)", () => {
    const d = dimensionsFromDiagonal(49, 32, 9);
    expect(r2(d.widthIn)).toBe(47.17);
    expect(r2(d.heightIn)).toBe(13.27);
    expect(r2(d.widthCm)).toBe(119.81);
    expect(r2(d.heightCm)).toBe(33.7);
  });
});

test.describe("F-09 — Absurd-value warning (math still computes)", () => {
  test("diagonal 250in, 16:9 -> width still computes 217.89in / 553.45cm", () => {
    const d = dimensionsFromDiagonal(250, 16, 9);
    expect(r2(d.widthIn)).toBe(217.89);
    expect(r2(d.widthCm)).toBe(553.45);
  });
});
