# Audio

All sound is synthesised by `scripts/make-sfx.mjs`; nothing is downloaded. No narration in the film.

- 48 kHz, 16-bit, stereo WAV in `public/audio/`.
- Effects peak at -12 dBFS, the pad at -26 dBFS.
- One sound per event. Cues come from markers, scene cuts, joins, inserts and caption frames, all placed on output frames of the cut.
- A failed gate sounds restrained: no alarm, no siren.
- The pad fades in over the first 60 frames and out over the last 60.
