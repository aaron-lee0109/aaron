import { createCommands } from './commands.js';
import { createHistory } from './history.js';

const MAX_LINES = 200;

const panel = document.getElementById('terminal');
const output = panel.querySelector('.terminal-output');
const form = panel.querySelector('form');
const input = panel.querySelector('input');
const closeButton = panel.querySelector('button');

const history = createHistory();
let commands = null;
let returnFocusTo = null;

const createLine = (text, className) => {
  const line = document.createElement('p');
  line.textContent = text;
  line.className = className;
  return line;
};

const print = (text, className = '') => {
  output.append(createLine(text, className));
  if (output.children.length > MAX_LINES) output.firstElementChild.remove();
  output.scrollTop = output.scrollHeight;
};

const clear = () => output.replaceChildren();

const close = () => {
  panel.hidden = true;
  returnFocusTo?.focus();
};

const execute = entry => {
  const [name, ...rest] = entry.toLowerCase().split(/\s+/);
  const command = commands.get(name);
  return command ? command(rest.join(' ')) : `No such thing as “${name}”. Try help.`;
};

const submit = event => {
  event.preventDefault();
  const entry = input.value.trim();
  input.value = '';
  if (!entry) return;
  history.add(entry);
  print(`> ${entry}`, 'typed');
  const reply = execute(entry);
  if (reply) print(reply);
};

const recall = entry => {
  input.value = entry;
};

const KEY_ACTIONS = {
  Escape: close,
  ArrowUp: () => recall(history.older()),
  ArrowDown: () => recall(history.newer()),
};

const handleKey = event => {
  const action = KEY_ACTIONS[event.key];
  if (!action) return;
  event.preventDefault();
  action();
};

const setUp = ({ openRun }) => {
  commands = createCommands({ openRun, clear, close });
  form.addEventListener('submit', submit);
  panel.addEventListener('keydown', handleKey);
  closeButton.addEventListener('click', close);
  print('You found the back door. Type help.');
};

export const openTerminal = actions => {
  if (!commands) setUp(actions);
  if (!panel.hidden) return;
  returnFocusTo = document.activeElement;
  panel.hidden = false;
  input.focus();
};
