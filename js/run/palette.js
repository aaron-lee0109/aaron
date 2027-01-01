const DAY = {
  skyTop: '#d5dbe0',
  skyBottom: '#f6f5f1',
  farHills: '#c6ccbf',
  middleHills: '#aeb592',
  nearHills: '#6f7a4a',
  verge: '#47561f',
  road: '#8f9294',
  roadLine: '#d9dbdb',
  stone: '#6b6d6a',
  stoneHighlight: '#85877f',
  runner: '#23261a',
  shirt: '#d9694a',
  text: '#2b2b2b',
  hasStars: false,
};

const NIGHT = {
  skyTop: '#0c1118',
  skyBottom: '#253040',
  farHills: '#2c3836',
  middleHills: '#27341d',
  nearHills: '#1c2712',
  verge: '#141c0c',
  road: '#3b3f42',
  roadLine: '#666b6e',
  stone: '#53564f',
  stoneHighlight: '#686b62',
  runner: '#ededed',
  shirt: '#d9694a',
  text: '#ededed',
  hasStars: true,
};

const prefersDark = matchMedia('(prefers-color-scheme: dark)');

export const currentPalette = () => (prefersDark.matches ? NIGHT : DAY);
