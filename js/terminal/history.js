export const createHistory = () => {
  const entries = [];
  let position = 0;

  const add = entry => {
    entries.push(entry);
    position = entries.length;
  };

  const older = () => {
    position = Math.max(0, position - 1);
    return entries[position] ?? '';
  };

  const newer = () => {
    position = Math.min(entries.length, position + 1);
    return entries[position] ?? '';
  };

  return { add, older, newer };
};
