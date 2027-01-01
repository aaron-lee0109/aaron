import { fillCircle, fillDome, fillEllipse } from './shapes.js';

const WOOL = '#f4f1ea';
const SHEEP_SKIN = '#2e2b28';
const LEG_POSITIONS = [11, 17, 29, 35];
const LEG = { width: 3, height: 11 };
const WOOL_PUFFS = [
  { x: 13, y: 18, radius: 9 },
  { x: 23, y: 22, radius: 10 },
  { x: 33, y: 19, radius: 9 },
  { x: 22, y: 14, radius: 9 },
  { x: 31, y: 13, radius: 7 },
];

const drawStone = (pen, colors, { x, ground, width, height }) => {
  pen.fillStyle = colors.stone;
  fillDome(pen, x + width / 2, ground, width / 2, height);
  pen.fillStyle = colors.stoneHighlight;
  fillDome(pen, x + width * 0.4, ground - height * 0.4, width * 0.24, height * 0.36);
};

const drawStones = (pen, colors, { x, ground, width, height }) => {
  drawStone(pen, colors, { x, ground, width: width * 0.58, height });
  drawStone(pen, colors, { x: x + width * 0.46, ground, width: width * 0.54, height: height * 0.75 });
};

const drawSheepLegs = (pen, x, ground) => {
  pen.fillStyle = SHEEP_SKIN;
  LEG_POSITIONS.forEach(leg => pen.fillRect(x + leg, ground - LEG.height, LEG.width, LEG.height));
};

const drawWool = (pen, x, ground) => {
  pen.fillStyle = WOOL;
  WOOL_PUFFS.forEach(puff => fillCircle(pen, x + puff.x, ground - puff.y, puff.radius));
};

const drawSheepHead = (pen, x, ground) => {
  pen.fillStyle = SHEEP_SKIN;
  fillEllipse(pen, x + 7, ground - 23, 6, 7.5, -0.4);
  pen.fillStyle = '#ffffff';
  fillCircle(pen, x + 5, ground - 25, 1.5);
};

const drawSheep = (pen, colors, { x, ground }) => {
  drawSheepLegs(pen, x, ground);
  drawWool(pen, x, ground);
  drawSheepHead(pen, x, ground);
};

const DRAW_BY_KIND = { stone: drawStone, stones: drawStones, sheep: drawSheep };

export const drawObstacles = (pen, view, colors, run) => {
  for (const { kind, x, width, height } of run.obstacles) {
    DRAW_BY_KIND[kind](pen, colors, { x: x - run.distance, ground: view.ground, width, height });
  }
};
