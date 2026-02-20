# Guitar Scale Degree Trainer

Degree-first guitar scale trainer that drills formulas (for example `1 2 b3 4 5 6 b7`) with timed highlighting and Web Audio playback.

## Features

- Built-in library:
  - Major (Ionian), Natural Minor (Aeolian)
  - Dorian, Phrygian, Lydian, Mixolydian, Locrian
  - Major Pentatonic, Minor Pentatonic
- Degree token parser/validator (`b/#` plus optional `bb/x`).
- Semitone conversion from tonic via major-degree reference map.
- Tempo program runner (default `40 -> 120`, `+20`).
- Start / Pause / Resume / Stop transport.
- Relationships panel with degree-based conceptual links.
- Unit tests for parser, semitone conversion, and tempo logic.

## Local run

```bash
cd scales
npm test
npm run serve
```

Open [http://localhost:8080](http://localhost:8080).

## Deploy on Render (Git + Render flow)

1. Push `/Users/manojmaharaj/Documents/New project/scales` to a GitHub repo.
2. Create a Render **Static Site** from that repo.
3. Render auto-detects `render.yaml`.
4. Deploy.

## Other free options

- GitHub Pages (static deployment from `main` branch).
- Cloudflare Pages (connect repo, no build command needed for this app).

## Technical notes

- Audio scheduling uses `AudioContext.currentTime` with a short look-ahead queue to reduce drift.
- Visual cursor updates are synchronized from scheduled event times.
- Scale definitions stay degree-based; note names are only derived for audio frequency.

## Fretboard extension (degree-first)

Future fretboard view can keep degrees primary by:

1. Representing each string as semitone offsets from open string pitch classes.
2. Converting selected scale degree tokens into allowed semitone classes relative to tonic.
3. Highlighting fret positions whose pitch class matches those classes.
4. Labeling each highlighted fret with its degree token (not note names by default).
5. Layering CAGED/pattern drills by filtering the highlighted set to shape windows.
