import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { CUT_TOTAL } from "../config/edit";
import { SFX_CUES } from "../config/sfx";

const PAD_FADE = 60;

const padVolume = (frame: number): number => Math.max(0, Math.min(1, frame / PAD_FADE, (CUT_TOTAL - 1 - frame) / PAD_FADE));

export const FilmAudio: React.FC = () => (
  <>
    <Sequence durationInFrames={CUT_TOTAL} layout="none">
      <Audio src={staticFile("audio/pad.wav")} loop loopVolumeCurveBehavior="extend" volume={padVolume} />
    </Sequence>
    {SFX_CUES.map((cue) => (
      <Sequence key={cue.frame} from={cue.frame} durationInFrames={cue.frames} layout="none">
        <Audio src={staticFile(cue.file)} volume={cue.volume} />
      </Sequence>
    ))}
  </>
);
