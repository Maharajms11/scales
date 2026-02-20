import test from "node:test";
import assert from "node:assert/strict";
import {
  degreeTokenToSemitoneOffset,
  isValidDegreeToken,
  parseDegreeToken
} from "../src/lib/degrees.js";

test("degree token parser accepts expected valid tokens", () => {
  assert.equal(isValidDegreeToken("1"), true);
  assert.equal(isValidDegreeToken("b3"), true);
  assert.equal(isValidDegreeToken("#4"), true);
  assert.equal(isValidDegreeToken("bb7"), true);
  assert.equal(isValidDegreeToken("x5"), true);
});

test("degree token parser rejects invalid tokens", () => {
  assert.equal(isValidDegreeToken("0"), false);
  assert.equal(isValidDegreeToken("8"), false);
  assert.equal(isValidDegreeToken("bbb3"), false);
  assert.equal(isValidDegreeToken("h2"), false);
  assert.equal(isValidDegreeToken(""), false);
});

test("semitone conversion is correct for common formulas", () => {
  assert.equal(degreeTokenToSemitoneOffset("1"), 0);
  assert.equal(degreeTokenToSemitoneOffset("2"), 2);
  assert.equal(degreeTokenToSemitoneOffset("b3"), 3);
  assert.equal(degreeTokenToSemitoneOffset("3"), 4);
  assert.equal(degreeTokenToSemitoneOffset("#4"), 6);
  assert.equal(degreeTokenToSemitoneOffset("b7"), 10);
});

test("parser returns rich payload for valid token", () => {
  const parsed = parseDegreeToken("b6");
  assert.equal(parsed.valid, true);
  assert.equal(parsed.accidental, "b");
  assert.equal(parsed.degreeNumber, 6);
  assert.equal(parsed.semitoneOffset, 8);
});
