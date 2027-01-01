export const RUNNER = { x: 70, width: 26, height: 44 };

const UNITS_PER_METRE = 40;
const GRAVITY = 2000;
const FLOATY_GRAVITY = 1450;
const JUMP_SPEED = 620;
const START_SPEED = 290;
const MAX_SPEED = 640;
const ACCELERATION = 7;
const FIRST_OBSTACLE_AT = 620;
const MIN_GAP_S = 0.95;
const EXTRA_GAP_S = 0.95;
const FORGIVENESS = 6;
const OFFSCREEN_MARGIN = 100;

const OBSTACLES = [
  { kind: 'stone', width: 26, height: 20 },
  { kind: 'stones', width: 50, height: 22 },
  { kind: 'sheep', width: 46, height: 34 },
];

export const startRun = () => ({
  distance: 0,
  speed: START_SPEED,
  height: 0,
  climb: 0,
  isFloating: false,
  obstacles: [],
  nextObstacleAt: FIRST_OBSTACLE_AT,
  isOver: false,
});

export const metres = run => Math.floor(run.distance / UNITS_PER_METRE);

export const isAirborne = run => run.height > 0 || run.climb > 0;

export const jump = run => {
  if (isAirborne(run) || run.isOver) return false;
  run.climb = JUMP_SPEED;
  run.isFloating = true;
  return true;
};

export const stopFloating = run => {
  run.isFloating = false;
};

const moveForward = (run, seconds) => {
  run.speed = Math.min(MAX_SPEED, run.speed + ACCELERATION * seconds);
  run.distance += run.speed * seconds;
};

const land = run => {
  run.height = 0;
  run.climb = 0;
};

const moveThroughAir = (run, seconds) => {
  if (!isAirborne(run)) return;
  const gravity = run.isFloating && run.climb > 0 ? FLOATY_GRAVITY : GRAVITY;
  run.climb -= gravity * seconds;
  run.height += run.climb * seconds;
  if (run.height <= 0) land(run);
};

const pickObstacle = random => OBSTACLES[Math.floor(random() * OBSTACLES.length)];

const addObstaclesAhead = (run, viewWidth, random) => {
  while (run.nextObstacleAt < run.distance + viewWidth + OFFSCREEN_MARGIN) {
    const obstacle = { ...pickObstacle(random), x: run.nextObstacleAt };
    const gapSeconds = MIN_GAP_S + random() * EXTRA_GAP_S;
    run.obstacles.push(obstacle);
    run.nextObstacleAt += obstacle.width + run.speed * gapSeconds;
  }
};

const dropPassedObstacles = run => {
  const cutoff = run.distance - OFFSCREEN_MARGIN;
  run.obstacles = run.obstacles.filter(({ x, width }) => x + width > cutoff);
};

const isTouching = (run, obstacle) => {
  const left = run.distance + RUNNER.x + FORGIVENESS;
  const right = run.distance + RUNNER.x + RUNNER.width - FORGIVENESS;
  return right > obstacle.x + FORGIVENESS
    && left < obstacle.x + obstacle.width - FORGIVENESS
    && run.height < obstacle.height - FORGIVENESS;
};

export const step = (run, seconds, viewWidth, random = Math.random) => {
  if (run.isOver) return;
  moveForward(run, seconds);
  moveThroughAir(run, seconds);
  addObstaclesAhead(run, viewWidth, random);
  dropPassedObstacles(run);
  run.isOver = run.obstacles.some(obstacle => isTouching(run, obstacle));
};
