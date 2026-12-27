import test from "node:test";
import assert from "node:assert/strict";
import { splitEqually, checkCustomShares, toPaise } from "../utils/splitAmounts.js";

test("equal shares always add up to the total", () => {
  assert.deepEqual(splitEqually(100, 3), [33.34, 33.33, 33.33]);
  for (let paise = 1; paise < 5000; paise += 7) {
    for (let count = 1; count <= 7; count++) {
      const total = splitEqually(paise / 100, count).reduce((sum, share) => sum + toPaise(share), 0);
      assert.equal(total, paise);
    }
  }
});

test("custom shares tolerate decimals but must match the total", () => {
  assert.equal(checkCustomShares(5.44, [1.02, 4.42]), null);
  assert.equal(checkCustomShares(0.3, [0.1, 0.2]), null);
  assert.ok(checkCustomShares(100, [50, 49.99]));
});

test("custom shares can't be negative or invalid", () => {
  assert.ok(checkCustomShares(100, [150, -50]));
  assert.ok(checkCustomShares(100, [NaN, 100]));
});
