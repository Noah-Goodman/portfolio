import { GOLFER } from "./golfer-size";
import { PixelGrid, type Cell } from "./pixels";

type Pose = {
  hands: Cell;
  club: Cell;
  hips?: Cell;
  shoulders?: Cell;
  backFoot?: Cell;
  backKnee?: Cell;
  frontKnee?: Cell;
  /** The club passes behind the head and body. */
  clubBehind?: boolean;
};

// Joint positions on the sprite grid. The golfer faces the viewer and swings left to right.
const poses: Pose[] = [
  { hands: [31, 32], club: [33, 48] }, // Address
  { hands: [21, 28], club: [7, 33], shoulders: [29, 20] }, // Takeaway
  { hands: [17, 13], club: [38, 5], shoulders: [28, 19], frontKnee: [33, 41], clubBehind: true }, // Top
  { hands: [20, 26], club: [6, 15], hips: [32, 32] }, // Downswing
  { hands: [32, 31], club: [35, 48], hips: [32, 32], backKnee: [28, 41] }, // Impact
  { hands: [44, 26], club: [58, 20], hips: [33, 32], backKnee: [29, 41], backFoot: [26, 48] }, // Release
  { hands: [43, 13], club: [20, 8], hips: [33, 31], shoulders: [32, 19], backKnee: [30, 41], backFoot: [27, 47], clubBehind: true }, // Finish
];

function drawPose(pose: Pose) {
  const grid = new PixelGrid(GOLFER.width, GOLFER.height);
  const [hx, hy] = pose.hips ?? [30, 32];
  const [sx, sy] = pose.shoulders ?? [30, 20];
  const backFoot = pose.backFoot ?? [23, 48];
  const backKnee = pose.backKnee ?? [25, 41];
  const frontKnee = pose.frontKnee ?? [35, 41];
  const frontFoot: Cell = [37, 48];

  // Trousers and shoes
  grid.line([hx - 3, hy + 1], backKnee, 5, "var(--cream)");
  grid.line(backKnee, backFoot, 4, "var(--cream)");
  grid.line([hx + 3, hy + 1], frontKnee, 5, "var(--cream)");
  grid.line(frontKnee, frontFoot, 4, "var(--cream)");
  grid.line([hx + 1, hy + 4], [frontKnee[0] - 2, frontKnee[1]], 1, "var(--muted)");
  grid.rect(backFoot[0] - 4, backFoot[1], 7, 2, "var(--dark)");
  grid.rect(frontFoot[0] - 2, frontFoot[1], 7, 2, "var(--dark)");

  // Shirt and belt
  for (let y = sy - 2; y <= hy; y++) {
    const t = (y - sy + 2) / (hy - sy + 2);
    const center = sx + (hx - sx) * t;
    const half = 7 - 1.6 * Math.min(1, t * 1.4) - (y === sy - 2 ? 2 : 0);
    grid.rect(Math.round(center - half), y, Math.round(half * 2), 1, "var(--orange)");
    grid.rect(Math.round(center - half), y, 2, 1, "#cf6233");
  }
  grid.rect(hx - 5, hy, 10, 2, "var(--rust)");

  // Head and cap
  grid.rect(sx - 2, sy - 5, 4, 4, "var(--skin)");
  grid.ellipse(sx, sy - 9, 4.4, 4.4, "var(--skin)");
  grid.rect(sx - 4, sy - 14, 9, 4, "var(--cream)");
  grid.rect(sx - 3, sy - 15, 7, 1, "var(--cream)");
  grid.rect(sx - 4, sy - 11, 11, 1, "var(--orange)");
  grid.set(sx, sy - 8, "var(--dark)");
  grid.set(sx + 3, sy - 8, "var(--dark)");

  grid.outline("var(--dark)");
  const drawClub = (layer: PixelGrid) => {
    layer.line(pose.hands, pose.club, 1, "var(--muted)");
    layer.rect(pose.club[0] - 1, pose.club[1] - 1, 4, 3, "var(--cream)");
  };
  if (pose.clubBehind) {
    const back = new PixelGrid(GOLFER.width, GOLFER.height);
    drawClub(back);
    back.outline("var(--dark)");
    back.cells.forEach((color, index) => { grid.cells[index] ??= color; });
  }

  // The club and arms sit on their own layer so they keep an outline over the shirt.
  const front = new PixelGrid(GOLFER.width, GOLFER.height);
  if (!pose.clubBehind) drawClub(front);
  front.line([sx - 6, sy], pose.hands, 3, "var(--orange)");
  front.line([sx + 5, sy], pose.hands, 3, "var(--orange)");
  const elbow = ([ax, ay]: Cell): Cell => [ax + (pose.hands[0] - ax) * .5, ay + (pose.hands[1] - ay) * .5];
  front.line(elbow([sx - 6, sy]), pose.hands, 3, "var(--skin)");
  front.line(elbow([sx + 5, sy]), pose.hands, 3, "var(--skin)");
  front.rect(pose.hands[0] - 1, pose.hands[1] - 1, 4, 4, "var(--cream)");
  front.outline("var(--dark)");
  front.cells.forEach((color, index) => { if (color) grid.cells[index] = color; });
  return grid.paths();
}

export const golferPoses = poses.map(drawPose);
