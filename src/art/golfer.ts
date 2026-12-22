import { GOLFER } from "./golfer-size";
import { PixelGrid, type Cell } from "./pixels";

/** Where the golfer looks: down at the ball, out at the viewer, or up at the shot. */
type Look = "down" | "out" | "up" | "left" | "right";

type Pose = {
  look: Look;
  hands: Cell;
  club: Cell;
  /** How far the chest has turned: address, wound up away from the viewer, or through to the viewer. */
  chest: "side" | "back" | "through";
  hips?: Cell;
  shoulders?: Cell;
  heel?: boolean;
  /** Arms and club pass behind the head and body. */
  behind?: boolean;
  /** The club points at the viewer, so its head looks bigger. */
  near?: boolean;
};

// The golfer is right-handed and the target is the viewer: left foot nearest, chest toward the left edge.
const poses: Pose[] = [
  { look: "out", chest: "side", hands: [25, 31], club: [18, 47] }, // 0 Address, looking at the target
  { look: "down", chest: "side", hands: [25, 31], club: [18, 47] }, // 1 Address, looking at the ball
  { look: "down", chest: "side", hands: [26, 29], club: [22, 41] }, // 2 Takeaway
  { look: "down", chest: "back", hands: [27, 24], club: [44, 9] }, // 3 Halfway back
  { look: "down", chest: "back", hands: [40, 11], club: [49, 14], behind: true }, // 4 Top
  { look: "down", chest: "back", hands: [30, 25], club: [46, 14] }, // 5 Downswing
  { look: "down", chest: "side", hands: [26, 31], club: [18, 47], hips: [34, 32], heel: true }, // 6 Impact
  { look: "out", chest: "through", hands: [27, 27], club: [22, 36], heel: true, near: true }, // 7 Release
  { look: "up", chest: "through", hands: [43, 14], club: [20, 9], heel: true, behind: true }, // 8 Finish, watching the ball climb
  { look: "left", chest: "through", hands: [43, 14], club: [20, 9], heel: true, behind: true }, // 9 Finish, ball lands to the left
  { look: "right", chest: "through", hands: [43, 14], club: [20, 9], heel: true, behind: true }, // 10 Finish, ball lands to the right
];

function drawHead(grid: PixelGrid, [x, y]: Cell, look: Look) {
  if (look === "down") {
    // Side of the face, tipped toward the ball.
    grid.ellipse(x, y, 4.4, 4.4, "var(--skin)");
    grid.rect(x - 5, y + 1, 2, 2, "var(--skin)");
    grid.rect(x - 4, y - 5, 9, 4, "var(--cream)");
    grid.rect(x - 3, y - 6, 7, 1, "var(--cream)");
    grid.rect(x + 2, y - 1, 3, 3, "#5b3a26");
    grid.rect(x - 8, y - 2, 9, 1, "var(--orange)");
    grid.set(x - 3, y + 1, "var(--dark)");
    return;
  }
  const up = look === "up" ? -1 : 0;
  const side = look === "left" ? -1 : look === "right" ? 1 : 0;
  grid.ellipse(x, y, 4.4, 4.4, "var(--skin)");
  grid.rect(x - 4, y - 5 + up, 9, up ? 3 : 4, "var(--cream)");
  grid.rect(x - 3, y - 6 + up, 7, 1, "var(--cream)");
  grid.rect(x - 4 + side, y - 2 + up * 2, 9, 1, "var(--orange)");
  if (!up) grid.rect(x - 3 + side, y - 1, 7, 1, "#c98d64");
  grid.set(x - 2 + side, y + 1 + up, "var(--dark)");
  grid.set(x + 2 + side, y + 1 + up, "var(--dark)");
  if (up) grid.rect(x - 1, y + 2, 2, 1, "#96391a");
}

function drawPose(pose: Pose) {
  const through = pose.chest === "through";
  const [hx, hy] = pose.hips ?? (through ? [34, 32] : [35, 32]);
  const [sx, sy] = pose.shoulders ?? (through ? [34, 20] : pose.chest === "back" ? [31, 20] : [30, 20]);
  // The near foot is the golfer's left. Its lower position on the sprite puts it closer to the viewer.
  const nearFoot: Cell = [33, 48];
  const farFoot: Cell = [33, 45];
  const nearKnee: Cell = [through ? 33 : 32, 41];
  const farKnee: Cell = pose.heel ? [36, 40] : [31, 39];
  const spread = through ? 2 : 0;

  const grid = new PixelGrid(GOLFER.width, GOLFER.height);
  /** Outlines a layer and adds it over, or under, what is already drawn. */
  const paste = (layer: PixelGrid, under = false) => {
    layer.outline("var(--dark)");
    layer.cells.forEach((color, index) => { if (color && !(under && grid.cells[index])) grid.cells[index] = color; });
  };
  const leg = (hip: Cell, knee: Cell, foot: Cell, far: boolean) => {
    const layer = new PixelGrid(GOLFER.width, GOLFER.height);
    const color = far ? "#d9cda6" : "var(--cream)";
    const lifted = far && pose.heel;
    const ankle: Cell = lifted ? [foot[0] + 3, foot[1] - 2] : foot;
    layer.line(hip, knee, 5, color);
    layer.line(knee, ankle, 4, color);
    if (lifted) {
      layer.rect(ankle[0] - 2, ankle[1], 4, 2, "var(--dark)");
      layer.rect(ankle[0] - 3, ankle[1] + 2, 3, 1, "var(--dark)");
    } else layer.rect(foot[0] - 5, foot[1], 8, 3, "var(--dark)");
    paste(layer);
  };
  leg([hx - spread, hy + 1], farKnee, farFoot, true);
  leg([hx + spread, hy + 1], nearKnee, nearFoot, false);

  // Shirt and belt.
  const body = new PixelGrid(GOLFER.width, GOLFER.height);
  const wide = through ? 6.6 : pose.chest === "back" ? 5.6 : 4.8;
  for (let y = sy - 2; y <= hy; y++) {
    const t = (y - sy + 2) / (hy - sy + 2);
    // A bent spine curves forward from the belt to the neck.
    const center = sx + (hx - sx) * t ** (through ? 1 : 1.25);
    const half = wide - (wide - 4.6) * Math.min(1, t * 1.3) - (y === sy - 2 ? 1.6 : 0);
    const left = Math.round(center - half), width = Math.round(half * 2);
    body.rect(left, y, width, 1, "var(--orange)");
    // The side away from the sun is darker.
    if (through) body.rect(left, y, 2, 1, "#cf6233");
    else body.rect(left + width - 2, y, 2, 1, "#cf6233");
  }
  body.rect(hx - 5, hy, 10, 2, "var(--rust)");
  if (through) { body.set(sx - 1, sy - 1, "var(--cream)"); body.set(sx, sy, "var(--cream)"); body.set(sx + 1, sy - 1, "var(--cream)"); }
  paste(body);

  // Arms and club. The near arm is the golfer's left.
  const nearShoulder: Cell = through ? [sx + 5, sy] : [sx + 1, sy + 1];
  const farShoulder: Cell = through ? [sx - 6, sy] : [sx - 2, sy + 1];
  const arm = (layer: PixelGrid, from: Cell) => {
    const elbow: Cell = [from[0] + (pose.hands[0] - from[0]) * .5, from[1] + (pose.hands[1] - from[1]) * .5];
    layer.line(from, pose.hands, 3, "var(--orange)");
    layer.line(elbow, pose.hands, 3, "var(--skin)");
  };
  const club = new PixelGrid(GOLFER.width, GOLFER.height);
  club.line(pose.hands, pose.club, 1, "var(--muted)");
  if (pose.near) club.rect(pose.club[0] - 3, pose.club[1] - 2, 6, 5, "var(--cream)");
  else club.rect(pose.club[0] - 2, pose.club[1] - 1, 4, 3, "var(--cream)");
  const far = new PixelGrid(GOLFER.width, GOLFER.height);
  arm(far, farShoulder);
  const near = new PixelGrid(GOLFER.width, GOLFER.height);
  arm(near, nearShoulder);
  near.rect(pose.hands[0] - 1, pose.hands[1] - 1, 4, 4, "var(--cream)");

  // Neck and head.
  const head = new PixelGrid(GOLFER.width, GOLFER.height);
  const headX = through ? sx : sx - 2;
  head.rect(headX - 1, sy - 5, 4, 4, "var(--skin)");
  drawHead(head, [headX, sy - 9], pose.look);

  if (pose.behind) {
    paste(head);
    paste(far, !through);
    paste(near);
    paste(club, true);
  } else {
    paste(far);
    paste(club);
    paste(near);
    paste(head);
  }
  return grid.paths();
}

export const golferPoses = poses.map(drawPose);
