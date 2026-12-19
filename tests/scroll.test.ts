import assert from "node:assert/strict";
import test from "node:test";
import { initialScroll, updateScroll } from "../src/utils/scroll";
test("Scrolling down compacts the bars and scrolling up restores them", () => {
  const down = updateScroll(initialScroll, 112, 800);
  assert.ok(down.compact);
  assert.ok(updateScroll(down, 96, 800).compact);
  const up = updateScroll(down, 60, 800);
  assert.equal(up.compact, false);
  assert.equal(updateScroll(up, 68, 800).compact, false);
  assert.deepEqual(updateScroll(down, 0, 800), initialScroll);
});
test("Bounce, short pages and a change of viewport height don't flip the bars", () => {
  assert.deepEqual(updateScroll(initialScroll, -35, 800), initialScroll);
  assert.equal(updateScroll(initialScroll, 112, 54).compact, false);
  const end = updateScroll(initialScroll, 850, 800);
  assert.equal(end.anchor, 800);
  assert.equal(updateScroll(end, 774, 774).compact, true);
});
