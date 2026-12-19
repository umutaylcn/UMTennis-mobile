import test from "node:test";
import assert from "node:assert/strict";
import { swipeTarget, tabRoutes } from "../src/utils/tabSwipe";

test("Horizontal swipes move to one adjacent tab without wrapping", () => {
  assert.equal(swipeTarget("/", 125, 6, 250, 390), "/results");
  assert.equal(swipeTarget("/", -125, 6, -250, 390), "/rankings");
  tabRoutes.forEach((path, i) => {
    assert.equal(swipeTarget(path, -200, 15, -350, 390), tabRoutes[i + 1]);
    assert.equal(swipeTarget(path, 200, 15, 350, 390), tabRoutes[i - 1]);
  });
});

test("Ignore small, diagonal and reversed gestures, but accept a short flick", () => {
  assert.equal(swipeTarget("/", 35, 2, 900, 360), undefined);
  assert.equal(swipeTarget("/", 58, 2, -700, 360), undefined);
  assert.equal(swipeTarget("/", 97, 88, 800, 360), undefined);
  assert.equal(swipeTarget("/saved", 155, 2, 900, 360), undefined);
  assert.equal(swipeTarget("/model", 48, 4, 800, 360), "/rankings");
});
