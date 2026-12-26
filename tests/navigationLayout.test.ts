import assert from "node:assert/strict";
import test from "node:test";
import { navigationLayout } from "../src/utils/navigationLayout";

test("tall status and home areas use smaller controls without losing either inset", () => {
  const bars = navigationLayout(844, { top: 47, bottom: 34 });
  assert.equal(bars.header, 48);
  assert.equal(bars.footer, 50);
  assert.equal(bars.viewport, 665);
  assert.equal(navigationLayout(844, { top: 20, bottom: 0 }).footer, 60);
});

test("bars leave room for touch targets and visible content across orientations", () => {
  for (const [height, top, bottom] of [
    [568, 20, 0],
    [667, 20, 0],
    [800, 24, 48],
    [844, 47, 34],
    [852, 59, 34],
    [932, 59, 34],
    [915, 36, 24],
    [1024, 24, 20],
    [320, 24, 0],
    [390, 0, 21],
  ]) {
    const { header, compactHeader, footer, compactFooter, viewport } =
      navigationLayout(height, { top, bottom });
    assert.equal(viewport + header + footer + top + bottom, height);
    assert.ok(viewport > height / 2);
    assert.ok(header >= compactHeader && compactHeader >= 44);
    assert.ok(footer >= compactFooter && compactFooter >= 48);
    assert.ok(header + footer - compactHeader - compactFooter < 42);
  }
});
