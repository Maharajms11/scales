export const SCALE_LIBRARY = [
  {
    id: "major-ionian",
    name: "Major (Ionian)",
    degreeTokens: ["1", "2", "3", "4", "5", "6", "7"],
    family: "diatonic",
    description: "Bright major reference pattern and source of the seven modes."
  },
  {
    id: "natural-minor-aeolian",
    name: "Natural Minor (Aeolian)",
    degreeTokens: ["1", "2", "b3", "4", "5", "b6", "b7"],
    family: "diatonic",
    description: "Core minor sound with lowered 3, 6, and 7."
  },
  {
    id: "dorian",
    name: "Dorian",
    degreeTokens: ["1", "2", "b3", "4", "5", "6", "b7"],
    family: "diatonic",
    description: "Minor flavor with a natural 6."
  },
  {
    id: "phrygian",
    name: "Phrygian",
    degreeTokens: ["1", "b2", "b3", "4", "5", "b6", "b7"],
    family: "diatonic",
    description: "Dark mode defined by the flat 2."
  },
  {
    id: "lydian",
    name: "Lydian",
    degreeTokens: ["1", "2", "3", "#4", "5", "6", "7"],
    family: "diatonic",
    description: "Major mode with a raised 4."
  },
  {
    id: "mixolydian",
    name: "Mixolydian",
    degreeTokens: ["1", "2", "3", "4", "5", "6", "b7"],
    family: "diatonic",
    description: "Major mode with a flat 7."
  },
  {
    id: "locrian",
    name: "Locrian",
    degreeTokens: ["1", "b2", "b3", "4", "b5", "b6", "b7"],
    family: "diatonic",
    description: "Diminished-flavored mode with flat 2 and flat 5."
  },
  {
    id: "major-pentatonic",
    name: "Major Pentatonic",
    degreeTokens: ["1", "2", "3", "5", "6"],
    family: "pentatonic",
    description: "Major color with 4 and 7 removed."
  },
  {
    id: "minor-pentatonic",
    name: "Minor Pentatonic",
    degreeTokens: ["1", "b3", "4", "5", "b7"],
    family: "pentatonic",
    description: "Minor color with 2 and b6 removed from natural minor."
  }
];

export const SCALE_LOOKUP = Object.fromEntries(
  SCALE_LIBRARY.map((scale) => [scale.id, scale])
);

export function getScaleById(scaleId) {
  return SCALE_LOOKUP[scaleId] ?? null;
}
