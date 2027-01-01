const HILL_STEP = 8;
const STAR_COUNT = 70;
const STAR_SIZE = 1.6;
const VERGE_HEIGHT = 6;
const ROAD_HEIGHT = 40;
const ROAD_LINE = { spacing: 90, length: 38, thickness: 3, offset: 20 };

const HILLS = [
  { color: 'farHills', drift: 0.08, base: 120, size: 60, spread: 260 },
  { color: 'middleHills', drift: 0.2, base: 62, size: 38, spread: 170 },
  { color: 'nearHills', drift: 0.42, base: 22, size: 18, spread: 110 },
];

const drawStars = (pen, { width, ground }) => {
  pen.fillStyle = '#ffffff';
  for (let star = 0; star < STAR_COUNT; star++) {
    pen.globalAlpha = 0.25 + (star % 4) * 0.18;
    pen.fillRect((star * 197.3) % width, (star * 71.7) % (ground * 0.75), STAR_SIZE, STAR_SIZE);
  }
  pen.globalAlpha = 1;
};

const drawSky = (pen, view, colors) => {
  const gradient = pen.createLinearGradient(0, 0, 0, view.ground);
  gradient.addColorStop(0, colors.skyTop);
  gradient.addColorStop(1, colors.skyBottom);
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, view.width, view.height);
  if (colors.hasStars) drawStars(pen, view);
};

const hillHeight = ({ base, size, spread, drift }, x, distance) => {
  const along = (x + distance * drift) / spread;
  return base + size * (Math.sin(along) + 0.5 * Math.sin(along * 2.3 + 1));
};

const drawHill = (pen, { width, ground }, hill, distance) => {
  pen.beginPath();
  pen.moveTo(0, ground);
  for (let x = 0; x <= width + HILL_STEP; x += HILL_STEP) {
    pen.lineTo(x, ground - hillHeight(hill, x, distance));
  }
  pen.lineTo(width, ground);
  pen.fill();
};

const drawHills = (pen, view, colors, distance) => {
  for (const hill of HILLS) {
    pen.fillStyle = colors[hill.color];
    drawHill(pen, view, hill, distance);
  }
};

const drawRoadLines = (pen, { width, ground }, distance) => {
  const { spacing, length, thickness, offset } = ROAD_LINE;
  for (let x = -(distance % spacing); x < width; x += spacing) {
    pen.fillRect(x, ground + offset, length, thickness);
  }
};

const drawRoad = (pen, view, colors, distance) => {
  const { width, height, ground } = view;
  pen.fillStyle = colors.verge;
  pen.fillRect(0, ground - VERGE_HEIGHT, width, height - ground + VERGE_HEIGHT);
  pen.fillStyle = colors.road;
  pen.fillRect(0, ground - 2, width, ROAD_HEIGHT);
  pen.fillStyle = colors.roadLine;
  drawRoadLines(pen, view, distance);
};

export const drawLandscape = (pen, view, colors, distance) => {
  drawSky(pen, view, colors);
  drawHills(pen, view, colors, distance);
  drawRoad(pen, view, colors, distance);
};
