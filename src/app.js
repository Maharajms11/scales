import { SCALE_LIBRARY, getScaleById } from "./data/scales.js";
import {
  degreeTokenToSemitoneOffset,
  validateScaleDefinition
} from "./lib/degrees.js";
import { buildDegreeSequence, buildPlaybackPlan, buildTempoLadder } from "./lib/tempo.js";
import { ToneSynth } from "./engine/audioSynth.js";
import { ScaleTrainerEngine } from "./engine/trainerEngine.js";
import { renderRelationships } from "./ui/relationships.js";

SCALE_LIBRARY.forEach((scale) => validateScaleDefinition(scale));

const TONIC_OPTIONS = [
  { label: "A2 (110 Hz)", hz: 110 },
  { label: "A3 (220 Hz)", hz: 220 },
  { label: "C4 (261.63 Hz)", hz: 261.63 },
  { label: "E4 (329.63 Hz)", hz: 329.63 }
];

const state = {
  selectedScaleId: SCALE_LIBRARY[0].id,
  direction: "ascending",
  startBpm: 40,
  endBpm: 120,
  stepBpm: 20,
  repetitionsPerTempo: 1,
  tempoPauseMode: "one-bar",
  tonicHz: 220,
  waveform: "sine",
  nerdMode: false,
  activeDegreeIndex: null,
  activeTempoBpm: null
};

let currentPlan = null;

const elements = {
  scaleSelect: document.querySelector("#scaleSelect"),
  directionSelect: document.querySelector("#directionSelect"),
  startBpmInput: document.querySelector("#startBpm"),
  endBpmInput: document.querySelector("#endBpm"),
  stepBpmInput: document.querySelector("#stepBpm"),
  repetitionsInput: document.querySelector("#repetitions"),
  pauseModeSelect: document.querySelector("#pauseMode"),
  tonicSelect: document.querySelector("#tonicSelect"),
  waveformSelect: document.querySelector("#waveformSelect"),
  nerdModeToggle: document.querySelector("#nerdMode"),
  degreeDisplay: document.querySelector("#degreeDisplay"),
  tempoLadder: document.querySelector("#tempoLadder"),
  currentTempo: document.querySelector("#currentTempo"),
  progressLabel: document.querySelector("#progressLabel"),
  tempoProgressLabel: document.querySelector("#tempoProgressLabel"),
  overallProgressBar: document.querySelector("#overallProgressBar"),
  stageProgressBar: document.querySelector("#stageProgressBar"),
  statusText: document.querySelector("#statusText"),
  metronomePulse: document.querySelector("#metronomePulse"),
  relationshipsPanel: document.querySelector("#relationshipsPanel"),
  startButton: document.querySelector("#startButton"),
  pauseResumeButton: document.querySelector("#pauseResumeButton"),
  stopButton: document.querySelector("#stopButton"),
  trainerTabButton: document.querySelector("#trainerTabButton"),
  relationshipsTabButton: document.querySelector("#relationshipsTabButton"),
  trainerPanel: document.querySelector("#trainerPanel"),
  relationshipsPanelContainer: document.querySelector("#relationshipsPanelContainer")
};

const synth = new ToneSynth({ waveform: state.waveform });

const trainer = new ScaleTrainerEngine({
  synth,
  onStateChange: handleEngineStateChange,
  onClock: handleEngineClock,
  onStep: handleEngineStep,
  onComplete: handleEngineComplete
});

function getSelectedScale() {
  const scale = getScaleById(state.selectedScaleId);
  if (!scale) {
    throw new Error(`Unknown scale id "${state.selectedScaleId}"`);
  }
  return scale;
}

function readNumericInput(input, fallback, minimum = 1, maximum = 300) {
  const value = Number(input.value);
  if (!Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(maximum, Math.max(minimum, Math.round(value)));
}

function readUiState() {
  state.selectedScaleId = elements.scaleSelect.value;
  state.direction = elements.directionSelect.value;
  state.startBpm = readNumericInput(elements.startBpmInput, state.startBpm, 20, 280);
  state.endBpm = readNumericInput(elements.endBpmInput, state.endBpm, 20, 280);
  state.stepBpm = readNumericInput(elements.stepBpmInput, state.stepBpm, 1, 80);
  state.repetitionsPerTempo = readNumericInput(elements.repetitionsInput, 1, 1, 16);
  state.tempoPauseMode = elements.pauseModeSelect.value;
  state.tonicHz = Number(elements.tonicSelect.value);
  state.waveform = elements.waveformSelect.value;
  state.nerdMode = elements.nerdModeToggle.checked;
  synth.setWaveform(state.waveform);
}

function buildPlanFromState() {
  const scale = getSelectedScale();
  return buildPlaybackPlan({
    degreeTokens: scale.degreeTokens,
    direction: state.direction,
    startBpm: state.startBpm,
    endBpm: state.endBpm,
    stepBpm: state.stepBpm,
    repetitionsPerTempo: state.repetitionsPerTempo,
    tempoPauseMode: state.tempoPauseMode
  });
}

function renderScaleSelect() {
  elements.scaleSelect.innerHTML = SCALE_LIBRARY.map(
    (scale) => `<option value="${scale.id}">${scale.name}</option>`
  ).join("");
}

function renderTonicSelect() {
  elements.tonicSelect.innerHTML = TONIC_OPTIONS.map(
    (option) => `<option value="${option.hz}">${option.label}</option>`
  ).join("");
  elements.tonicSelect.value = String(state.tonicHz);
}

function renderTempoLadder(activeTempo = null) {
  const ladder = buildTempoLadder({
    startBpm: state.startBpm,
    endBpm: state.endBpm,
    stepBpm: state.stepBpm
  });

  elements.tempoLadder.innerHTML = ladder
    .map((tempo) => {
      const activeClass = activeTempo === tempo ? " active" : "";
      return `<span class="tempo-pill${activeClass}">${tempo}</span>`;
    })
    .join('<span class="tempo-arrow">→</span>');
}

function renderDegrees(activeDegreeIndex = null) {
  const scale = getSelectedScale();
  const sequence = buildDegreeSequence(scale.degreeTokens, state.direction);
  elements.degreeDisplay.innerHTML = sequence
    .map((token, index) => {
      const semitone = degreeTokenToSemitoneOffset(token);
      const activeClass = index === activeDegreeIndex ? " active" : "";
      const nerdMarkup = state.nerdMode ? `<small>${semitone >= 0 ? "+" : ""}${semitone} st</small>` : "";
      return `<button class="degree-chip${activeClass}" data-degree="${token}" data-index="${index}">
        <span>${token}</span>
        ${nerdMarkup}
      </button>`;
    })
    .join("");
}

function renderRelationshipsPanel() {
  renderRelationships(elements.relationshipsPanel, getSelectedScale());
}

function renderIdleStatus() {
  elements.currentTempo.textContent = "Current tempo: -";
  elements.progressLabel.textContent = "Scale progress: waiting to start";
  elements.tempoProgressLabel.textContent = "Tempo stage: waiting to start";
  elements.overallProgressBar.style.width = "0%";
  elements.stageProgressBar.style.width = "0%";
}

function flashPulse() {
  elements.metronomePulse.classList.remove("pulse");
  elements.metronomePulse.offsetWidth;
  elements.metronomePulse.classList.add("pulse");
}

function setControlsDisabled(disabled) {
  [
    elements.scaleSelect,
    elements.directionSelect,
    elements.startBpmInput,
    elements.endBpmInput,
    elements.stepBpmInput,
    elements.repetitionsInput,
    elements.pauseModeSelect,
    elements.tonicSelect,
    elements.waveformSelect,
    elements.nerdModeToggle
  ].forEach((control) => {
    control.disabled = disabled;
  });
}

function updatePlayButtons() {
  if (trainer.state === "running") {
    elements.startButton.disabled = true;
    elements.pauseResumeButton.disabled = false;
    elements.pauseResumeButton.textContent = "Pause";
    elements.stopButton.disabled = false;
    elements.statusText.textContent = "Running";
    return;
  }
  if (trainer.state === "paused") {
    elements.startButton.disabled = true;
    elements.pauseResumeButton.disabled = false;
    elements.pauseResumeButton.textContent = "Resume";
    elements.stopButton.disabled = false;
    elements.statusText.textContent = "Paused";
    return;
  }

  elements.startButton.disabled = false;
  elements.pauseResumeButton.disabled = true;
  elements.pauseResumeButton.textContent = "Pause";
  elements.stopButton.disabled = true;
  elements.statusText.textContent = "Stopped";
}

async function previewDegree(token) {
  await synth.ensureReady();
  const semitoneOffset = degreeTokenToSemitoneOffset(token);
  const frequency = state.tonicHz * Math.pow(2, semitoneOffset / 12);
  const now = synth.now() + 0.01;
  synth.playAtFrequency(frequency, now, 0.24);
  renderDegrees(null);
}

function handleDegreeClick(event) {
  const button = event.target.closest("[data-degree]");
  if (!button || trainer.state !== "stopped") {
    return;
  }
  const token = button.dataset.degree;
  previewDegree(token);
}

async function handleStart() {
  readUiState();
  currentPlan = buildPlanFromState();
  renderTempoLadder();
  renderDegrees();
  setControlsDisabled(true);
  await trainer.start({ plan: currentPlan, tonicHz: state.tonicHz });
}

function handlePauseResume() {
  if (trainer.state === "running") {
    trainer.pause();
    return;
  }
  if (trainer.state === "paused") {
    trainer.resume();
  }
}

function handleStop() {
  trainer.stop();
}

function handleEngineStateChange({ state: engineState }) {
  setControlsDisabled(engineState === "running" || engineState === "paused");
  updatePlayButtons();
  if (engineState === "stopped") {
    renderDegrees(null);
    renderTempoLadder();
    renderIdleStatus();
  }
}

function getNotesPerStage() {
  if (!currentPlan) {
    return 0;
  }
  return currentPlan.sequence.length * currentPlan.repetitionsPerTempo;
}

function handleEngineClock({ playheadSec, totalDurationSec, stages }) {
  const overallPercent = totalDurationSec > 0 ? Math.min(100, (playheadSec / totalDurationSec) * 100) : 0;
  elements.overallProgressBar.style.width = `${overallPercent.toFixed(1)}%`;

  if (!stages?.length) {
    return;
  }

  const activeStage =
    [...stages]
      .reverse()
      .find((stage) => playheadSec >= stage.stageStartTimeSec) ?? stages[0];

  elements.currentTempo.textContent = `Current tempo: ${activeStage.tempoBpm} BPM`;
  renderTempoLadder(activeStage.tempoBpm);
}

function handleEngineStep(event) {
  const notesPerStage = getNotesPerStage();
  const stageBeatPosition = event.repIndex * currentPlan.sequence.length + event.degreeIndex + 1;
  const stagePercent = notesPerStage > 0 ? (stageBeatPosition / notesPerStage) * 100 : 0;

  state.activeDegreeIndex = event.degreeIndex;
  state.activeTempoBpm = event.tempoBpm;

  renderDegrees(event.degreeIndex);
  renderTempoLadder(event.tempoBpm);
  flashPulse();

  elements.currentTempo.textContent = `Current tempo: ${event.tempoBpm} BPM`;
  elements.progressLabel.textContent = `Scale progress: beat ${event.beatIndex + 1}`;
  elements.tempoProgressLabel.textContent = `Tempo stage ${event.tempoStageIndex + 1}: beat ${stageBeatPosition} of ${notesPerStage}`;
  elements.stageProgressBar.style.width = `${Math.min(100, stagePercent).toFixed(1)}%`;
}

function handleEngineComplete() {
  elements.statusText.textContent = "Complete";
}

function handleConfigChange() {
  if (trainer.state !== "stopped") {
    return;
  }
  readUiState();
  renderDegrees();
  renderTempoLadder();
  renderRelationshipsPanel();
}

function setTab(tab) {
  const trainerActive = tab === "trainer";
  elements.trainerTabButton.classList.toggle("active", trainerActive);
  elements.relationshipsTabButton.classList.toggle("active", !trainerActive);
  elements.trainerPanel.hidden = !trainerActive;
  elements.relationshipsPanelContainer.hidden = trainerActive;
}

function installEventListeners() {
  elements.degreeDisplay.addEventListener("click", handleDegreeClick);
  elements.startButton.addEventListener("click", () => {
    handleStart().catch((error) => {
      elements.statusText.textContent = `Error: ${error.message}`;
      trainer.stop();
    });
  });
  elements.pauseResumeButton.addEventListener("click", handlePauseResume);
  elements.stopButton.addEventListener("click", handleStop);

  [
    elements.scaleSelect,
    elements.directionSelect,
    elements.startBpmInput,
    elements.endBpmInput,
    elements.stepBpmInput,
    elements.repetitionsInput,
    elements.pauseModeSelect,
    elements.tonicSelect,
    elements.waveformSelect,
    elements.nerdModeToggle
  ].forEach((control) => {
    control.addEventListener("change", handleConfigChange);
  });

  elements.trainerTabButton.addEventListener("click", () => setTab("trainer"));
  elements.relationshipsTabButton.addEventListener("click", () => setTab("relationships"));
}

function init() {
  renderScaleSelect();
  renderTonicSelect();
  elements.scaleSelect.value = state.selectedScaleId;
  elements.directionSelect.value = state.direction;
  elements.startBpmInput.value = String(state.startBpm);
  elements.endBpmInput.value = String(state.endBpm);
  elements.stepBpmInput.value = String(state.stepBpm);
  elements.repetitionsInput.value = String(state.repetitionsPerTempo);
  elements.pauseModeSelect.value = state.tempoPauseMode;
  elements.waveformSelect.value = state.waveform;
  elements.nerdModeToggle.checked = state.nerdMode;

  renderDegrees();
  renderTempoLadder();
  renderRelationshipsPanel();
  renderIdleStatus();
  updatePlayButtons();
  setTab("trainer");
  installEventListeners();
}

init();
