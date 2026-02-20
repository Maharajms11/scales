import { degreeTokenToSemitoneOffset } from "./degrees.js";

export function buildTempoLadder({ startBpm = 40, endBpm = 120, stepBpm = 20 } = {}) {
  if (stepBpm <= 0) {
    throw new Error("Tempo step must be greater than 0.");
  }
  if (startBpm <= 0 || endBpm <= 0) {
    throw new Error("Tempo values must be greater than 0.");
  }

  const tempos = [];
  const direction = startBpm <= endBpm ? 1 : -1;
  const signedStep = Math.abs(stepBpm) * direction;
  let current = startBpm;

  while (direction > 0 ? current <= endBpm : current >= endBpm) {
    tempos.push(current);
    current += signedStep;
  }

  return tempos;
}

export function buildDegreeSequence(degreeTokens, direction = "ascending") {
  if (!Array.isArray(degreeTokens) || degreeTokens.length === 0) {
    throw new Error("Degree tokens are required.");
  }
  if (direction === "ascending") {
    return [...degreeTokens];
  }
  if (direction === "descending") {
    return [...degreeTokens].reverse();
  }
  if (direction === "up-down") {
    if (degreeTokens.length <= 1) {
      return [...degreeTokens];
    }
    const descendingReturn = [...degreeTokens].reverse().slice(1, -1);
    return [...degreeTokens, ...descendingReturn];
  }
  throw new Error(`Unknown direction "${direction}".`);
}

export function buildPlaybackPlan({
  degreeTokens,
  direction = "ascending",
  startBpm = 40,
  endBpm = 120,
  stepBpm = 20,
  repetitionsPerTempo = 1,
  tempoPauseMode = "one-bar"
}) {
  const tempos = buildTempoLadder({ startBpm, endBpm, stepBpm });
  const sequence = buildDegreeSequence(degreeTokens, direction);
  const semitoneOffsets = sequence.map((token) => degreeTokenToSemitoneOffset(token));

  const events = [];
  const stages = [];
  let currentTimeSec = 0;
  let globalBeatIndex = 0;

  tempos.forEach((tempoBpm, tempoStageIndex) => {
    const beatDurationSec = 60 / tempoBpm;
    const stageStartTimeSec = currentTimeSec;
    const stageFirstEventIndex = events.length;

    for (let repIndex = 0; repIndex < repetitionsPerTempo; repIndex += 1) {
      sequence.forEach((degreeToken, degreeIndex) => {
        events.push({
          type: "note",
          timeSec: currentTimeSec,
          beatIndex: globalBeatIndex,
          tempoBpm,
          tempoStageIndex,
          repIndex,
          degreeIndex,
          degreeToken,
          semitoneOffset: semitoneOffsets[degreeIndex]
        });
        currentTimeSec += beatDurationSec;
        globalBeatIndex += 1;
      });
    }

    const stageEndTimeSec = currentTimeSec;
    stages.push({
      tempoStageIndex,
      tempoBpm,
      stageStartTimeSec,
      stageEndTimeSec,
      stageFirstEventIndex,
      stageLastEventIndex: events.length - 1
    });

    const isLastStage = tempoStageIndex === tempos.length - 1;
    if (!isLastStage && tempoPauseMode === "one-bar") {
      const pauseDurationSec = beatDurationSec * 4;
      events.push({
        type: "transition",
        timeSec: currentTimeSec,
        durationSec: pauseDurationSec,
        tempoBpm,
        tempoStageIndex
      });
      currentTimeSec += pauseDurationSec;
    }
  });

  return {
    tempos,
    sequence,
    events,
    stages,
    totalDurationSec: currentTimeSec,
    repetitionsPerTempo,
    direction,
    tempoPauseMode
  };
}
