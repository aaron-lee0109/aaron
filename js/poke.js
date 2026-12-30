// A creature to poke, with a count shared by every visitor.
// The count is kept by a free public service that needs no key: https://v2.jasoncameron.dev/abacus
{
  const COUNTER = 'https://abacus.jasoncameron.dev';
  const live = ['aaronlee.ai', 'www.aaronlee.ai'].includes(location.hostname);
  const NAME = live ? 'aaronlee.ai/pokes' : 'aaronlee.ai-dev/pokes'; // testing doesn't touch the real count
  const SEND_EVERY = 400; // ms. The service allows 30 requests in 10 seconds.
  const SLOW_DOWN = 10_000; // ms to pause if it says we sent too many
  const MAX_WAITING = 50;

  const button = document.getElementById('poke');
  const label = document.getElementById('poke-count');
  const creature = button.querySelector('.creature');
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  const wait = ms => new Promise(done => setTimeout(done, ms));

  // Counting

  let total = null; // the last count from the service, or null if it can't be reached
  let waiting = 0; // pokes not sent yet
  let sending = false;

  const show = () => {
    if (total === null) return;
    const count = total + waiting;
    label.textContent = count === 0 ? 'Never been poked'
      : `Poked ${count.toLocaleString()} ${count === 1 ? 'time' : 'times'}`;
  };

  const ask = async action => {
    const response = await fetch(`${COUNTER}/${action}/${NAME}`, { signal: AbortSignal.timeout(8000) });
    if (response.status === 404) return 0; // nobody has poked it yet
    if (response.status === 429) return null; // too many requests
    if (!response.ok) throw new Error(`Counter said ${response.status}`);
    const { value } = await response.json();
    if (!Number.isSafeInteger(value)) throw new Error('Counter sent something odd');
    return value;
  };

  const send = async () => {
    if (sending) return;
    sending = true;
    while (waiting > 0) {
      try {
        const value = await ask('hit');
        if (value === null) {
          await wait(SLOW_DOWN);
          continue;
        }
        waiting--;
        total = Math.max(total ?? 0, value);
        show();
      } catch {
        waiting = 0; // give up quietly; the creature still works
        show();
      }
      await wait(SEND_EVERY);
    }
    sending = false;
  };

  // Moods

  const GRUMPY_AT = 10, HIDE_AT = 20;
  let pokes = 0; // since it last calmed down
  let hiding = false;
  let faceTimer, calmTimer;

  const mood = name => { button.dataset.mood = name; };
  const resting = () => (pokes >= GRUMPY_AT ? 'grumpy' : 'open');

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
    if (waiting < MAX_WAITING) waiting++;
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
    if (pokes >= HIDE_AT) {
      mood('grumpy');
      hide();
      return;
    }
    mood(pokes >= GRUMPY_AT ? 'grumpy' : 'happy');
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
