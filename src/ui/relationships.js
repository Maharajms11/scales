const MODES_ROTATION = [
  { name: "Ionian", fromMajorDegree: "1" },
  { name: "Dorian", fromMajorDegree: "2" },
  { name: "Phrygian", fromMajorDegree: "3" },
  { name: "Lydian", fromMajorDegree: "4" },
  { name: "Mixolydian", fromMajorDegree: "5" },
  { name: "Aeolian", fromMajorDegree: "6" },
  { name: "Locrian", fromMajorDegree: "7" }
];

const SCALE_SPECIFIC = {
  "major-pentatonic": {
    label: "Major pentatonic relationship",
    text: "Major pentatonic = major scale with degrees 4 and 7 removed.",
    formula: "1 2 3 5 6"
  },
  "minor-pentatonic": {
    label: "Minor pentatonic relationship",
    text: "Minor pentatonic = natural minor with degrees 2 and b6 removed.",
    formula: "1 b3 4 5 b7"
  }
};

function modeRotationMarkup() {
  const chips = MODES_ROTATION.map(
    (mode) =>
      `<span class="mode-chip"><strong>${mode.name}</strong> starts from major degree ${mode.fromMajorDegree}</span>`
  ).join("");

  return `
    <article class="relation-card">
      <h3>Modes are major-scale rotations</h3>
      <p>All modes use one pitch set but shift the tonal center to a different degree.</p>
      <div class="mode-chip-wrap">${chips}</div>
    </article>
  `;
}

function relativeLinkMarkup() {
  return `
    <article class="relation-card">
      <h3>Relative major/minor concept</h3>
      <p>The same pitch collection can feel major or minor depending on which degree acts as 1 (home).</p>
      <p class="small">Think: same notes, different gravity point.</p>
    </article>
  `;
}

function scaleSpecificMarkup(scaleId) {
  const spec = SCALE_SPECIFIC[scaleId];
  if (!spec) {
    return `
      <article class="relation-card">
        <h3>Selected scale formula</h3>
        <p>Keep hearing this as degree motion from 1, not fixed letter names.</p>
      </article>
    `;
  }
  return `
    <article class="relation-card">
      <h3>${spec.label}</h3>
      <p>${spec.text}</p>
      <p class="formula">${spec.formula}</p>
    </article>
  `;
}

export function renderRelationships(container, scale) {
  container.innerHTML = `
    ${modeRotationMarkup()}
    ${scaleSpecificMarkup(scale.id)}
    ${relativeLinkMarkup()}
  `;
}
