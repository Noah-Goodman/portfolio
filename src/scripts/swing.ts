import { GOLFER } from "../art/golfer-size";
export { GOLFER };

/** The end of each swing pose, as a fraction of one shot. */
const POSE_ENDS = [.03, .08, .12, .155, .22, .25, .28, .325];
/** The finish, which he holds until the next swing. He watches the ball climb, then looks to the side where it lands. */
const FINISH = { up: 8, left: 9, right: 10 };
export const IMPACT = .27;
/** Width of the ball sprite at full size, in CSS pixels. */
export const SHOT_BALL = 168;

/** The range plays on desktop screens with motion allowed. The same media query is in the styles. */
export const supportsRange = window.matchMedia("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine) and (min-width: 768px) and (min-height: 700px)");

/** Shows the pose for a moment of the shot. `look` is when he turns from the climbing ball to where it lands. */
export function showPose(poses: SVGGElement[], phase: number, side: "left" | "right" = "left", look = .55) {
  const swinging = POSE_ENDS.findIndex((end) => phase < end);
  const pose = swinging !== -1 ? swinging : phase < look ? FINISH.up : FINISH[side];
  poses.forEach((element, index) => { element.style.opacity = index === pose ? "1" : "0"; });
}
