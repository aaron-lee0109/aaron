const KEY = 'bestRun';

export const readBest = () => {
  try {
    return Number(localStorage.getItem(KEY)) || 0;
  } catch {
    return 0;
  }
};

export const saveBest = distance => {
  try {
    localStorage.setItem(KEY, distance);
  } catch {
    return;
  }
};
