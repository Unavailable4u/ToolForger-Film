export interface StageBackgroundConfig {
  src: string | null;
  position: string;
  dim: number;
  blurPx: number;
  drift: number;
}

export const STAGE_BACKGROUND: StageBackgroundConfig = {
  src: null,
  position: "50% 32%",
  dim: 0,
  blurPx: 0,
  drift: 0.05,
};
