const openRun = async () => {
  const game = await import('./run/game.js');
  game.openRun();
};

const openTerminal = async () => {
  const terminal = await import('./terminal/terminal.js');
  terminal.openTerminal({ openRun });
};

const isTyping = event => event.target.matches('input, textarea, select');
const hasModifier = event => event.metaKey || event.ctrlKey || event.altKey;
const isDialogOpen = () => document.querySelector('dialog[open]') !== null;

const isTerminalShortcut = event =>
  event.key === '/' && !isTyping(event) && !hasModifier(event) && !isDialogOpen();

const openTerminalOnShortcut = event => {
  if (!isTerminalShortcut(event)) return;
  event.preventDefault();
  openTerminal();
};

const showRunner = () => {
  const runner = document.getElementById('runner');
  runner.addEventListener('click', openRun);
  runner.hidden = false;
};

showRunner();
addEventListener('keydown', openTerminalOnShortcut);
console.log('Psst. Press / on the page.');
