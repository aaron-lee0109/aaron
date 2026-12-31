{
  const COUNTER = 'https://abacus.jasoncameron.dev';
  const live = ['aaronlee.ai', 'www.aaronlee.ai'].includes(location.hostname);
  const NAME = live ? 'aaronlee.ai/pokes' : 'aaronlee.ai-dev/pokes';
  const SEND_INTERVAL_MS = 300;
  const RATE_LIMIT_PAUSE_MS = 10_000;
  const RECENT_MS = 10_000;
  const MAX_UNSENT = 50;

  const button = document.getElementById('poke');
  const label = document.getElementById('poke-count');
  const creature = button.querySelector('.creature');
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  const wait = ms => new Promise(done => setTimeout(done, ms));

  const openStorage = () => {
    try {
      return window.localStorage ?? {};
    } catch {
      return {};
    }
  };

  const storage = openStorage();
  const storedNumber = key => Number(storage[key]) || 0;
  const unsent = () => storedNumber('unsentPokes');
  const addUnsent = amount => { storage.unsentPokes = Math.max(0, unsent() + amount); };

  let total = null;
  let inFlight = 0;
  let sending = false;

  const show = () => {
    if (total === null) return;
    const count = total + inFlight + unsent();
    storage.lastCount = count;
    storage.lastCountAt = Date.now();
    label.textContent = count === 0 ? 'Never been poked'
      : `Poked ${count.toLocaleString()} ${count === 1 ? 'time' : 'times'}`;
  };

  const countBeforeReload = () => {
    const isRecent = Date.now() - storedNumber('lastCountAt') < RECENT_MS;
    return isRecent ? storedNumber('lastCount') - unsent() : 0;
  };

  const ask = async action => {
    const response = await fetch(`${COUNTER}/${action}/${NAME}`, {
      cache: 'no-store',
      keepalive: true,
      signal: AbortSignal.timeout(8000),
    });
    if (response.status === 404) return 0;
    if (response.status === 429) return null;
    if (!response.ok) throw new Error(`Counter said ${response.status}`);
    const { value } = await response.json();
    if (!Number.isSafeInteger(value)) throw new Error('Counter sent something odd');
    return value;
  };

  const sendOne = async () => {
    addUnsent(-1);
    inFlight = 1;
    let value = null;
    try {
      value = await ask('hit');
    } finally {
      inFlight = 0;
      if (value === null) addUnsent(1);
    }
    if (value !== null) total = Math.max(total ?? 0, value);
    show();
    return value !== null;
  };

  const send = async () => {
    if (sending) return;
    sending = true;
    try {
      while (unsent() > 0) {
        const wasCounted = await sendOne();
        await wait(wasCounted ? SEND_INTERVAL_MS : RATE_LIMIT_PAUSE_MS);
      }
    } catch {
      show();
    }
    sending = false;
  };

  const load = async () => {
    try {
      let value = await ask('get');
      while (value === null) {
        await wait(RATE_LIMIT_PAUSE_MS);
        value = await ask('get');
      }
      total = Math.max(total ?? 0, value, countBeforeReload());
      show();
    } catch {
      show();
    }
    send();
  };

  const GRUMPY_AFTER_POKES = 10, HIDE_AFTER_POKES = 20;
  let pokes = 0;
  let hiding = false;
  let faceTimer, calmTimer;

  const mood = name => { button.dataset.mood = name; };
  const resting = () => (pokes >= GRUMPY_AFTER_POKES ? 'grumpy' : 'open');

  const squish = () => {
    if (still.matches) return;
    creature.animate([
      { transform: 'scale(1, 1)' },
      { transform: 'scale(1.12, 0.8)', offset: 0.25 },
      { transform: 'scale(0.94, 1.08)', offset: 0.6 },
      { transform: 'scale(1, 1)' },
    ], { duration: 320, easing: 'ease-out' });
  };

  const hide = async () => {
    creature.getAnimations().forEach(animation => animation.cancel());
    hiding = true;
    button.classList.add('hiding');
    await wait(3000);
    button.classList.add('peeking');
    button.classList.remove('hiding');
    await wait(1600);
    button.classList.remove('peeking');
    pokes = 0;
    hiding = false;
    mood('open');
  };

  button.addEventListener('click', () => {
    if (hiding) return;
    pokes++;
    if (unsent() < MAX_UNSENT) addUnsent(1);
    show();
    send();

    clearTimeout(faceTimer);
    clearTimeout(calmTimer);
    if (pokes >= HIDE_AFTER_POKES) {
      mood('grumpy');
      hide();
      return;
    }
    squish();
    mood(pokes >= GRUMPY_AFTER_POKES ? 'grumpy' : 'happy');
    faceTimer = setTimeout(() => mood(resting()), 700);
    calmTimer = setTimeout(() => { pokes = 0; mood('open'); }, 6000);
  });

  mood('open');
  button.parentElement.hidden = false;
  load();
}
