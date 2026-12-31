{
  const COUNTER = 'https://abacus.jasoncameron.dev';
  const live = ['aaronlee.ai', 'www.aaronlee.ai'].includes(location.hostname);
  const NAME = live ? 'aaronlee.ai/pokes' : 'aaronlee.ai-dev/pokes';
  const SEND_INTERVAL_MS = 400;
  const RATE_LIMIT_PAUSE_MS = 10_000;
  const MAX_UNSENT = 50;

  const button = document.getElementById('poke');
  const label = document.getElementById('poke-count');
  const creature = button.querySelector('.creature');
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  const wait = ms => new Promise(done => setTimeout(done, ms));

  let total = null;
  let unsent = 0;
  let sending = false;

  const show = () => {
    if (total === null) return;
    const count = total + unsent;
    label.textContent = count === 0 ? 'Never been poked'
      : `Poked ${count.toLocaleString()} ${count === 1 ? 'time' : 'times'}`;
  };

  const ask = async action => {
    const response = await fetch(`${COUNTER}/${action}/${NAME}`, { signal: AbortSignal.timeout(8000) });
    if (response.status === 404) return 0;
    if (response.status === 429) return null;
    if (!response.ok) throw new Error(`Counter said ${response.status}`);
    const { value } = await response.json();
    if (!Number.isSafeInteger(value)) throw new Error('Counter sent something odd');
    return value;
  };

  const send = async () => {
    if (sending) return;
    sending = true;
    while (unsent > 0) {
      try {
        const value = await ask('hit');
        if (value === null) {
          await wait(RATE_LIMIT_PAUSE_MS);
          continue;
        }
        unsent--;
        total = Math.max(total ?? 0, value);
        show();
      } catch {
        unsent = 0;
        show();
      }
      await wait(SEND_INTERVAL_MS);
    }
    sending = false;
  };

  const GRUMPY_AFTER_POKES = 10, HIDE_AFTER_POKES = 20;
  let pokes = 0;
  let hiding = false;
  let faceTimer, calmTimer;

  const mood = name => { button.dataset.mood = name; };
  const resting = () => (pokes >= GRUMPY_AFTER_POKES ? 'grumpy' : 'open');

  const hide = async () => {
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
    if (unsent < MAX_UNSENT) unsent++;
    show();
    send();

    if (!still.matches) {
      creature.animate([
        { transform: 'scale(1, 1)' },
        { transform: 'scale(1.12, 0.8)', offset: 0.25 },
        { transform: 'scale(0.94, 1.08)', offset: 0.6 },
        { transform: 'scale(1, 1)' },
      ], { duration: 320, easing: 'ease-out' });
    }

    clearTimeout(faceTimer);
    clearTimeout(calmTimer);
    if (pokes >= HIDE_AFTER_POKES) {
      mood('grumpy');
      hide();
      return;
    }
    mood(pokes >= GRUMPY_AFTER_POKES ? 'grumpy' : 'happy');
    faceTimer = setTimeout(() => mood(resting()), 700);
    calmTimer = setTimeout(() => { pokes = 0; mood('open'); }, 6000);
  });

  mood('open');
  button.parentElement.hidden = false;
  ask('get').then(value => {
    if (value === null) return;
    total = Math.max(total ?? 0, value);
    show();
  }).catch(() => {});
}
