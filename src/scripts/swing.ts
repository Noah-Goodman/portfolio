import { GOLFER } from "../art/golfer-size";
export { GOLFER };

/** The end of each swing pose, as a fraction of one shot. */
const POSE_ENDS = [.07, .13, .22, .25, .28, .34, .6];
export const IMPACT = .27;

export function showPose(poses: SVGGElement[], phase: number) {
  const found = POSE_ENDS.findIndex((end) => phase < end);
  const pose = found === -1 ? 0 : found;
  poses.forEach((element, index) => { element.style.opacity = index === pose ? "1" : "0"; });
}
