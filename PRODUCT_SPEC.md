# Guitar Scale Degree Trainer - MVP Product Spec

## Core goal
Teach scale internalization through degree spelling and interval feel, not fixed note names.

## Primary screens
1. Trainer screen
   - Inputs: scale, direction, tonic, waveform, tempo ladder settings, reps, transition mode.
   - Main visualization: large degree chips (clickable while stopped).
   - Transport controls: Start, Pause/Resume, Stop.
   - Progress: current tempo, scale progress, stage progress, overall run progress.
2. Relationships screen
   - Modes-as-rotations overview in degree terms.
   - Pentatonic derivations (remove-degree logic).
   - Relative major/minor conceptual note.

## Main user flow
1. User chooses scale and exercise settings.
2. User presses Start.
3. App runs tempo stages (40 to 120 by +20 by default).
4. On each beat, one degree is highlighted and a tone is played.
5. User can Pause and Resume without losing current position.
6. User can Stop to reset and change settings.

## Core behavior rules
1. Scale data is stored as ordered `degreeTokens[]`.
2. Audio pitch is computed from tonic + degree token semitone offset.
3. Scheduler uses AudioContext time (not naive wall-clock interval timing) to avoid drift.
4. Stage transitions support one-bar pause or immediate switch.

## Edge cases handled
1. Pause/Resume preserves position and avoids skipping tempo stages.
2. Stopped-state changes to scale/tonic/direction redraw immediately.
3. Invalid degree tokens are rejected by parser/validator.
4. Master output level is conservative to reduce clipping risk.

## Future extension path
1. New scale families via same `degreeTokens` schema.
2. Degree-first fretboard overlay using per-string semitone maps.
3. Pattern drills and spaced repetition on top of existing playback engine.
