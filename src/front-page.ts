import { cities } from './content/cities.ts';
import { bandsFor, inView } from './lib/bands.ts';
import { formatMinute } from './lib/clock.ts';
import { dayIn } from './lib/daylight.ts';
import { prefersReducedMotion } from './lib/env.ts';
import { beginsBy } from './lib/light.ts';
import { everyMinute, minuteNow } from './lib/now.ts';

const OPENING = 1000;
/** A story that has not come by then was stopped, or is very slow. */
const PATIENCE = 8000;
const DAY = 24 * 60;

const front = document.querySelector<HTMLElement>('[data-front]')!;
const corner = document.querySelector<HTMLElement>('[data-corner]')!;
const bands = [...front.querySelectorAll<HTMLAnchorElement>('[data-band]')].map((element) => ({
  element,
  city: cities.find((city) => city.id === element.dataset.band)!,
  day: element.querySelector<HTMLElement>('[data-day]')!,
  time: element.querySelector<HTMLTimeElement>('[data-time]')!,
}));
type Band = (typeof bands)[number];
let opening = false;
/** Set once the page has asked for a story. */
let asked = 0;

const minuteIn = (band: Band) => minuteNow(new Date(), band.city.timeZone, 0);

/** Every city shows its own time, in the light it has at this moment. */
function tell() {
  if (opening) return;
  for (const band of bands) {
    band.time.textContent = formatMinute(minuteIn(band));
    band.time.hidden = false;
    band.day.style.opacity = String(dayIn(new Date(), band.city.place));
  }
}

function place(element: HTMLElement, { at, size }: { at: number; size: number }) {
  element.style.setProperty('--at', String(at));
  element.style.setProperty('--size', String(size));
}
/** Where a band covers the screen. A small phone may have scrolled the page. */
const screenful = () => inView(front.offsetHeight, scrollY, Math.min(front.offsetHeight, document.documentElement.clientHeight));
const spread = (active = -1) => bandsFor(bands.length, active).forEach((share, i) => place(bands[i]!.element, share));

function leave(band: Band) {
  if (!opening) return; // Called off meanwhile.
  asked = window.setTimeout(reset, PATIENCE);
  location.assign(band.element.href);
}

/** The band grows to the whole screen, its light turns to that of the story's beginning, and its clock runs on to where the story begins. */
function open(band: Band) {
  opening = true;
  const from = band.time.getBoundingClientRect();
  const now = minuteIn(band);
  const start = band.city.chapters[0]!.startMinute;
  const ahead = (start - now + DAY) % DAY;

  front.dataset.opening = '';
  const chosen = bands.indexOf(band);
  // Those before it stay where they are and are covered. Those after it leave.
  bands.forEach(({ element }, i) => {
    if (i === chosen) place(element, screenful());
    else if (i > chosen) element.style.setProperty('--at', '1');
  });
  band.day.style.opacity = beginsBy(band.city.turns) === 'day' ? '1' : '0';

  corner.textContent = formatMinute(now);
  corner.hidden = false;
  const to = corner.getBoundingClientRect();
  const travel = corner.animate(
    [{ transform: `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${from.height / to.height})` }, { transform: 'none' }],
    { duration: OPENING, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' },
  );
  const run = () => {
    if (!opening) return;
    const share = travel.effect!.getComputedTiming().progress ?? 1;
    corner.textContent = formatMinute(Math.floor(now + ahead * share) % DAY);
    if (travel.playState !== 'finished') requestAnimationFrame(run);
  };
  requestAnimationFrame(run);
  // The bands start a moment after the clock, and none may be cut short. Nothing is left to wait for after a return.
  const all = [travel, ...front.getAnimations({ subtree: true })];
  void Promise.allSettled(all.map((animation) => animation.finished)).then(() => leave(band));
}

/** Without motion, the chosen street fades in over the page. */
function fade(band: Band) {
  opening = true;
  const copy = band.element.cloneNode(true) as HTMLElement;
  copy.querySelector('.label')!.remove();
  const day = copy.querySelector<HTMLElement>('[data-day]')!;
  if (beginsBy(band.city.turns) === 'day') day.style.opacity = '1';
  else day.remove();
  copy.dataset.copy = '';
  copy.inert = true;
  place(copy, screenful());
  front.append(copy);
  copy.style.zIndex = '2';
  copy.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 }).finished.then(() => leave(band), () => {});
}

/** Shows all cities again. Needed when a story was called off, and because Back brings the page as it was left. */
function reset() {
  opening = false;
  clearTimeout(asked);
  asked = 0;
  corner.getAnimations().forEach((animation) => animation.cancel());
  corner.hidden = true;
  front.querySelectorAll('[data-copy]').forEach((copy) => copy.remove());
  delete front.dataset.opening;
  delete front.dataset.moves;
  spread();
  tell();
  requestAnimationFrame(() => requestAnimationFrame(() => (front.dataset.moves = '')));
}

/** The story is on its way before the band has opened. */
function prepare({ element }: Band) {
  if (document.querySelector(`link[rel="prefetch"][href="${element.getAttribute('href')}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = element.getAttribute('href')!;
  document.head.append(link);
}

bands.forEach((band, i) => {
  const { element } = band;
  element.addEventListener('pointerenter', (event) => {
    prepare(band);
    if (event.pointerType === 'mouse' && !opening) spread(i);
  });
  element.addEventListener('focus', () => {
    prepare(band);
    if (element.matches(':focus-visible') && !opening) spread(i);
  });
  element.addEventListener('blur', () => opening || spread());
  element.addEventListener('click', (event) => {
    if (asked) return; // Still here: this click simply follows the link.
    if (opening) event.preventDefault();
    // A new tab, or the keyboard, which goes there at once.
    if (opening || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.detail === 0) return;
    event.preventDefault();
    if (prefersReducedMotion()) fade(band);
    else open(band);
  });
});
document.documentElement.addEventListener('pointerleave', () => opening || spread());
addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !opening) return;
  stop();
  reset();
});
addEventListener('pageshow', (event) => event.persisted && reset());

everyMinute(tell);
front.dataset.moves = '';
