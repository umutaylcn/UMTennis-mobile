import test from "node:test";
import assert from "node:assert/strict";
import {
  swipeTarget,
  swipeIndex,
  tabRoutes,
  dragPage,
  pageOffset,
  settleMillis,
  tabWeight,
} from "../src/utils/tabSwipe";

test("Profile drag follows the finger and stays within four pages", () => {
  assert.equal(dragPage(1, 1, -180, 360, 4), 1.5);
  assert.equal(dragPage(3, 3, -120, 360, 4), 3);
  for (let i = 0; i < 4; i++) {
    assert.equal(
      swipeIndex(i, 4, -115, 8, 0, 360),
      i === 3 ? undefined : i + 1,
    );
    assert.equal(swipeIndex(i, 4, 115, 8, 0, 360), i === 0 ? undefined : i - 1);
  }
  assert.equal(swipeIndex(1, 4, -110, 180, 0, 360), undefined);
  assert.equal(swipeIndex(1, 4, -22, 0, -900, 360), undefined);
});

test("A half drag shows adjacent pages and fades both fixed tab highlights equally", () => {
  for (const width of [320, 360, 390, 430, 768]) {
    for (const direction of [-1, 1]) {
      const position = dragPage(2, 2, (direction * width) / 2, width);
      assert.equal(position, 2 - direction / 2);
      assert.equal(tabWeight(2, position, 2, 2), 0.5);
      assert.equal(tabWeight(2 - direction, position, 2, 2), 0.5);
      assert.equal(
        pageOffset(2, position, 2, 2) * width,
        (direction * width) / 2,
      );
      assert.equal(
        pageOffset(2 - direction, position, 2, 2) * width,
        (-direction * width) / 2,
      );
    }
  }
});

test("Jumping across the bar only highlights the departing and arriving tabs", () => {
  for (const [from, to] of [
    [0, 4],
    [4, 1],
  ]) {
    for (const fraction of [0, 0.25, 0.5, 0.75, 1]) {
      const position = from + (to - from) * fraction;
      const weights = tabRoutes.map((_, i) => tabWeight(i, position, from, to));
      assert.equal(weights[from], 1 - fraction);
      assert.equal(weights[to], fraction);
      assert.equal(
        weights.reduce((a, b) => a + b),
        1,
      );
    }
  }
});

test("Reversals track the finger, outer tabs have stops and fast flicks settle sooner", () => {
  assert.equal(dragPage(2, 2, 0, 390), 2);
  assert.equal(dragPage(0, 0, 240, 390), 0);
  assert.equal(dragPage(4, 4, -220, 390), 4);
  assert.equal(dragPage(2, 2, -630, 390), 3);
  assert.equal(dragPage(2, 1.9, -39, 390), 2);
  assert.ok(settleMillis(0.7, 1400, 390) < settleMillis(0.7, 100, 390));
});

test("Long jumps hide intermediate tabs without leaving a gap", () => {
  for (const [from, to] of [
    [4, 0],
    [0, 4],
    [1, 3],
  ]) {
    const position = (from + to) / 2;
    assert.equal(
      Math.abs(
        pageOffset(from, position, from, to) -
          pageOffset(to, position, from, to),
      ),
      1,
    );
    assert.ok(Math.abs(pageOffset(2, position, from, to)) >= 1);
  }
});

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
