import { drawLandscape } from './landscape.js';
import { drawObstacles } from './obstacles.js';
import { currentPalette } from './palette.js';
import { metres } from './rules.js';
import { drawRunner } from './runner.js';

const GROUND_AT = 0.7;
const MIN_VIEW = { width: 520, height: 400 };
const MAX_SCALE = 1.8;
const MAX_PIXEL_RATIO = 2;

const measureView = ({ clientWidth, clientHeight }) => {
  const scale = Math.min(MAX_SCALE, clientWidth / MIN_VIEW.width, clientHeight / MIN_VIEW.height);
  const height = clientHeight / scale;
  return { scale, width: clientWidth / scale, height, ground: height * GROUND_AT };
};

const drawScore = (pen, colors, run) => {
  pen.fillStyle = colors.text;
  pen.font = '500 26px Newsreader, Georgia, serif';
  pen.fillText(`${metres(run).toLocaleString()} m`, 24, 42);
};

export const createScene = canvas => {
  const pen = canvas.getContext('2d');
  let view = measureView(canvas);

  const resize = () => {
    const pixelRatio = Math.min(MAX_PIXEL_RATIO, devicePixelRatio);
    view = measureView(canvas);
    canvas.width = canvas.clientWidth * pixelRatio;
    canvas.height = canvas.clientHeight * pixelRatio;
    pen.scale(pixelRatio * view.scale, pixelRatio * view.scale);
  };

  const draw = run => {
    const colors = currentPalette();
    drawLandscape(pen, view, colors, run.distance);
    drawObstacles(pen, view, colors, run);
    drawRunner(pen, view, colors, run);
    drawScore(pen, colors, run);
  };

  return { draw, resize, viewWidth: () => view.width };
};
