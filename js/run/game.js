import { readBest, saveBest } from './best-distance.js';
import { bindControls } from './controls.js';
import { jump, metres, startRun, step, stopFloating } from './rules.js';
import { createScene } from './scene.js';

const MAX_STEP_S = 1 / 30;
const RESTART_DELAY_MS = 500;

const dialog = document.getElementById('run');
const canvas = dialog.querySelector('canvas');
const message = dialog.querySelector('p');
const closeButton = dialog.querySelector('button');
const scene = createScene(canvas);

let run = startRun();
let lastFrameAt = 0;
let endedAt = 0;
let frameRequest = 0;

const formatMetres = distance => `${distance.toLocaleString()} m`;

const describeResult = (distance, best) => {
  const isNewBest = best > 0 && distance > best;
  const comparison = isNewBest ? 'A new best!' : `Your best is ${formatMetres(Math.max(best, distance))}.`;
  return `You ran ${formatMetres(distance)}. ${comparison} Jump to go again.`;
};

const beginRun = () => {
  run = startRun();
  message.textContent = 'Tap or press space to jump. Hold to go higher.';
};

const finishRun = () => {
  const distance = metres(run);
  const best = readBest();
  endedAt = performance.now();
  message.textContent = describeResult(distance, best);
  if (distance > best) saveBest(distance);
};

const advance = seconds => {
  if (run.isOver) return;
  step(run, Math.min(MAX_STEP_S, seconds), scene.viewWidth());
  if (run.isOver) finishRun();
};

const showFrame = now => {
  advance((now - lastFrameAt) / 1000);
  lastFrameAt = now;
  scene.draw(run);
  frameRequest = requestAnimationFrame(showFrame);
};

const startLoop = () => {
  lastFrameAt = performance.now();
  frameRequest = requestAnimationFrame(showFrame);
};

const stopLoop = () => cancelAnimationFrame(frameRequest);

const canRestart = () => performance.now() - endedAt > RESTART_DELAY_MS;

const press = () => {
  if (run.isOver && canRestart()) beginRun();
  else if (jump(run)) message.textContent = '';
};

const resizeWhileOpen = () => {
  if (dialog.open) scene.resize();
};

bindControls({ dialog, canvas, onPress: press, onRelease: () => stopFloating(run) });
closeButton.addEventListener('click', () => dialog.close());
dialog.addEventListener('close', stopLoop);
new ResizeObserver(resizeWhileOpen).observe(canvas);

export const openRun = () => {
  if (dialog.open) return;
  dialog.showModal();
  canvas.focus();
  scene.resize();
  beginRun();
  startLoop();
};
