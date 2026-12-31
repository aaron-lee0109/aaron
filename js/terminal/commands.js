const findPageLinks = () => {
  const links = [...document.querySelectorAll('main a')];
  return new Map(links.map(link => [link.textContent.toLowerCase(), link.href]));
};

const openLink = name => {
  const links = findPageLinks();
  if (!links.has(name)) return `Open what? Try: ${[...links.keys()].join(', ')}`;
  window.open(links.get(name), '_blank', 'noopener');
  return `Opening ${name}.`;
};

const describeAaron = () => document.querySelector('main p').textContent;

export const createCommands = ({ openRun, clear, close }) => {
  const commands = new Map([
    ['help', () => [...commands.keys()].join(', ')],
    ['aaron', describeAaron],
    ['run', () => { close(); openRun(); }],
    ['open', openLink],
    ['clear', clear],
    ['exit', close],
  ]);
  return commands;
};
