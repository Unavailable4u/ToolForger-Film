export const ANCHORS: Record<string, { x: number; y: number }> = {
  "nav:registry": {
    "x": 894.72,
    "y": 52
  },
  "nav:approvals": {
    "x": 974.53,
    "y": 52
  },
  "nav:sessions": {
    "x": 1054.57,
    "y": 52
  },
  "nav:wanted": {
    "x": 1126.7,
    "y": 52
  },
  "nav:attacks": {
    "x": 1205.62,
    "y": 52
  },
  "nav:bench": {
    "x": 1296.96,
    "y": 52
  },
  "nav:live": {
    "x": 1368.27,
    "y": 52
  },
  "btn:promote": {
    "x": 1500.85,
    "y": 678.75
  },
  "row:0": {
    "x": 776.89,
    "y": 457.36
  },
  "row:1": {
    "x": 782.14,
    "y": 575.61
  },
  "row:2": {
    "x": 804.25,
    "y": 653.36
  },
  "row:3": {
    "x": 763.95,
    "y": 731.11
  },
  "row:4": {
    "x": 794.2,
    "y": 849.36
  },
  "row:5": {
    "x": 794.2,
    "y": 849.36
  },
  "terminal:tail": {
    "x": 348,
    "y": 291
  },
  "dash:center": {
    "x": 1140,
    "y": 450
  },
  "terminal:center": {
    "x": 348,
    "y": 450
  }
};

export function anchor(name: string, dx = 0, dy = 0): { x: number; y: number } {
  const point = ANCHORS[name];
  if (!point) throw new Error(`Unknown anchor: ${name}`);
  return { x: point.x + dx, y: point.y + dy };
}
