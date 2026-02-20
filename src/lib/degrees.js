const DEGREE_BASE_OFFSETS = Object.freeze({
  1: 0,
  2: 2,
  3: 4,
  4: 5,
  5: 7,
  6: 9,
  7: 11
});

const TOKEN_PATTERN = /^(bb|b|#|x)?([1-7])$/;

const ACCIDENTAL_OFFSETS = Object.freeze({
  "": 0,
  b: -1,
  "#": 1,
  bb: -2,
  x: 2
});

export function parseDegreeToken(token) {
  if (typeof token !== "string") {
    return { valid: false, error: "Degree token must be a string." };
  }

  const trimmed = token.trim();
  const match = trimmed.match(TOKEN_PATTERN);
  if (!match) {
    return {
      valid: false,
      token: trimmed,
      error: "Invalid token format. Expected optional accidental + degree 1..7."
    };
  }

  const accidental = match[1] ?? "";
  const degreeNumber = Number(match[2]);
  const accidentalOffset = ACCIDENTAL_OFFSETS[accidental];
  const semitoneOffset = DEGREE_BASE_OFFSETS[degreeNumber] + accidentalOffset;

  return {
    valid: true,
    token: trimmed,
    accidental,
    accidentalOffset,
    degreeNumber,
    semitoneOffset
  };
}

export function assertDegreeToken(token) {
  const parsed = parseDegreeToken(token);
  if (!parsed.valid) {
    throw new Error(parsed.error);
  }
  return parsed;
}

export function isValidDegreeToken(token) {
  return parseDegreeToken(token).valid;
}

export function degreeTokenToSemitoneOffset(token) {
  return assertDegreeToken(token).semitoneOffset;
}

export function validateScaleDefinition(scale) {
  if (!scale || typeof scale !== "object") {
    throw new Error("Scale must be an object.");
  }
  if (!Array.isArray(scale.degreeTokens) || scale.degreeTokens.length === 0) {
    throw new Error(`Scale "${scale.name ?? scale.id ?? "unknown"}" has no degree tokens.`);
  }

  const normalized = scale.degreeTokens.map((token) => assertDegreeToken(token).token);
  const tokenSet = new Set(normalized);
  if (tokenSet.size !== normalized.length) {
    throw new Error(`Scale "${scale.name ?? scale.id ?? "unknown"}" contains duplicate degrees.`);
  }
  return true;
}

export function degreesToSemitoneOffsets(tokens) {
  return tokens.map((token) => degreeTokenToSemitoneOffset(token));
}
