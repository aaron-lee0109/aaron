import { isAirborne, RUNNER } from './rules.js';
import { fillCircle, fillEllipse, strokeLine } from './shapes.js';

const STRIDE_LENGTH = 26;
const LEAN = 0.16;
const HIP = { x: 0, y: -19 };
const SHOULDER = { x: 0, y: -33 };
const HEAD = { x: 1, y: -40.5, radius: 5 };
const LEG_BONE = 10;
const ARM_BONE = 7.5;
const LIMB_THICKNESS = 4;
const SHIRT_THICKNESS = 8;

const LEAP_POSE = {
  legs: [{ upper: 1.1, bend: -0.7 }, { upper: -0.8, bend: -0.6 }],
  arms: [{ upper: -1, bend: 1.4 }, { upper: 1, bend: 1.2 }],
};
const FALLEN_POSE = {
  legs: [{ upper: 0.3, bend: -0.2 }, { upper: -0.2, bend: -0.3 }],
  arms: [{ upper: 2.4, bend: 0.3 }, { upper: -2.6, bend: 0.3 }],
};

const runningLeg = phase => ({
  upper: Math.sin(phase) * 0.85 + 0.15,
  bend: -0.25 - Math.max(0, Math.cos(phase)) * 1.4,
});

const runningArm = phase => ({ upper: Math.sin(phase) * 0.9, bend: 1.5 });

const runningPose = distance => {
  const phase = distance / STRIDE_LENGTH;
  const opposite = phase + Math.PI;
  return {
    legs: [runningLeg(phase), runningLeg(opposite)],
    arms: [runningArm(opposite), runningArm(phase)],
  };
};

const choosePose = run => {
  if (run.isOver) return FALLEN_POSE;
  return isAirborne(run) ? LEAP_POSE : runningPose(run.distance);
};

const endOfBone = (start, angle, length) => ({
  x: start.x + Math.sin(angle) * length,
  y: start.y + Math.cos(angle) * length,
});

const drawLimb = (pen, start, { upper, bend }, boneLength) => {
  const joint = endOfBone(start, upper, boneLength);
  const end = endOfBone(joint, upper + bend, boneLength);
  strokeLine(pen, [start, joint, end]);
};

const drawBody = (pen, colors) => {
  pen.lineWidth = SHIRT_THICKNESS;
  pen.strokeStyle = colors.shirt;
  strokeLine(pen, [SHOULDER, HIP]);
  pen.fillStyle = colors.runner;
  fillCircle(pen, HEAD.x, HEAD.y, HEAD.radius);
};

const drawFigure = (pen, colors, { legs, arms }) => {
  pen.lineCap = pen.lineJoin = 'round';
  pen.lineWidth = LIMB_THICKNESS;
  pen.strokeStyle = colors.runner;
  legs.forEach(leg => drawLimb(pen, HIP, leg, LEG_BONE));
  drawLimb(pen, SHOULDER, arms[0], ARM_BONE);
  drawBody(pen, colors);
  pen.lineWidth = LIMB_THICKNESS;
  pen.strokeStyle = colors.runner;
  drawLimb(pen, SHOULDER, arms[1], ARM_BONE);
};

const drawShadow = (pen, x, ground, height) => {
  pen.fillStyle = 'rgba(0, 0, 0, 0.2)';
  fillEllipse(pen, x, ground + 2, Math.max(5, 14 - height * 0.08), 3);
};

export const drawRunner = (pen, view, colors, run) => {
  const x = RUNNER.x + RUNNER.width / 2;
  drawShadow(pen, x, view.ground, run.height);
  pen.save();
  pen.translate(x, view.ground - run.height);
  pen.rotate(run.isOver ? -LEAN : LEAN);
  drawFigure(pen, colors, choosePose(run));
  pen.restore();
};
