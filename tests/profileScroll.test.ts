import assert from "node:assert/strict";
import test from "node:test";
import {
  nameHeight,
  profileScrollTarget,
  profileTravel,
} from "../src/utils/profileScroll";

test("the photo scrolls away until only the name remains, including on short screens", () => {
  for (const height of [94, 138, 209, 230, 289]) {
    const distance = height - nameHeight;
    assert.equal(profileTravel(-42, distance), 0);
    assert.equal(profileTravel(25, distance), 25);
    assert.equal(height - profileTravel(950, distance), 44);
    assert.equal(profileTravel(0, distance), 0);
  }
});

test("swiping preserves the same header and independent deep scroll positions", () => {
  const distance = 186;
  for (const offset of [0, 20, 186, 352, 2200]) {
    for (const travel of [0, 82, 185, distance]) {
      const target = profileScrollTarget(offset, travel, distance);
      assert.equal(profileTravel(target, distance), travel);
      if (travel === distance && offset > distance)
        assert.equal(target, offset);
    }
  }
});
