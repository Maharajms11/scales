import test from "node:test";
import assert from "node:assert/strict";
import {
  buildDegreeSequence,
  buildPlaybackPlan,
  buildTempoLadder
} from "../src/lib/tempo.js";

test("tempo ladder builds 40->120 step 20", () => {
  assert.deepEqual(buildTempoLadder({ startBpm: 40, endBpm: 120, stepBpm: 20 }), [
    40,
    60,
    80,
    100,
    120
  ]);
});

test("degree sequence supports up-down without duplicated endpoints", () => {
  assert.deepEqual(buildDegreeSequence(["1", "2", "3", "4"], "up-down"), [
    "1",
    "2",
    "3",
    "4",
    "3",
    "2"
  ]);
});

test("playback plan creates note events for each tempo and repetition", () => {
  const plan = buildPlaybackPlan({
    degreeTokens: ["1", "2", "b3", "4", "5"],
    direction: "ascending",
    startBpm: 40,
    endBpm: 80,
    stepBpm: 20,
    repetitionsPerTempo: 2,
    tempoPauseMode: "immediate"
  });

  assert.deepEqual(plan.tempos, [40, 60, 80]);
  assert.equal(plan.events.filter((event) => event.type === "note").length, 30);
  assert.equal(plan.stages.length, 3);
  assert.equal(plan.sequence.length, 5);
});

test("one-bar transition events are inserted between tempo stages", () => {
  const plan = buildPlaybackPlan({
    degreeTokens: ["1", "2", "3"],
    startBpm: 40,
    endBpm: 60,
    stepBpm: 20,
    repetitionsPerTempo: 1,
    tempoPauseMode: "one-bar"
  });

  const transitions = plan.events.filter((event) => event.type === "transition");
  assert.equal(transitions.length, 1);
  assert.equal(transitions[0].durationSec, 6);
});
