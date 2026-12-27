import gsap from 'gsap';
import type { City } from '../content/types.ts';
import { clamp } from '../lib/clock.ts';
import { prefersReducedMotion } from '../lib/env.ts';
import type { Story } from '../lib/story.ts';
import { observeVideos } from '../lib/video.ts';
import { cover, expandFrom, type Box } from './geometry.ts';

type Slug = string;
type Page = { title: string; content: Element };
type State = 'closed' | 'opening' | 'open' | 'closing';

const cardOf = (slug: Slug) => document.querySelector<HTMLElement>(`[data-person-link="${slug}"]`)!;
const personIn = (state: unknown): Slug | null => (state as { person?: Slug } | null)?.person ?? null;

/**
 * Shows a person's page over the story. The browser history decides who is open:
 * opening adds an entry, and every way of closing goes back.
 */
export function createOverlay(story: Story, city: City): { open(slug: Slug, card: HTMLElement): void; close(): void } {
  const url = (slug: Slug) => `${city.path}/people/${slug}`;
  const root = document.querySelector<HTMLElement>('[data-overlay]')!;
  const behind = document.querySelectorAll<HTMLElement>('.skip, #story, .credits, [data-clock], [data-sound]');
  const storyTitle = document.title;
  const pages = new Map<Slug, Promise<Page>>();
  const at = { t: 0 };

  let wanted: Slug | null = null;
  let shown: Slug | null = null;
  let leaving = false;
  let stopVideos = () => {};
  let from: Box | null = null;
  let tween: gsap.core.Tween | null = null;

  const setState = (state: State) => {
    root.dataset.state = state;
    root.hidden = state === 'closed';
    behind.forEach((element) => element.toggleAttribute('inert', state === 'opening' || state === 'open'));
  };

  function load(slug: Slug): Promise<Page> {
    const known = pages.get(slug);
    if (known) return known;
    const page = fetch(url(slug)).then(async (response) => {
      if (!response.ok) throw new Error(`${url(slug)} answered ${response.status}`);
      const parsed = new DOMParser().parseFromString(await response.text(), 'text/html');
      const content = parsed.querySelector('main[data-person] > *');
      if (!content) throw new Error(`${url(slug)} has no person in it`);
      content.querySelectorAll('noscript').forEach((element) => element.remove());
      return { title: parsed.title, content };
    });
    pages.set(slug, page);
    page.catch(() => pages.delete(slug));
    return page;
  }

  /** Where the portrait card is now, or null if it is not on screen to grow from. */
  function measure(slug: Slug): Box | null {
    const card = cardOf(slug);
    const box = card.querySelector('[data-card-picture]')!.getBoundingClientRect();
    const onScreen = card.closest<HTMLElement>('.stage')!.dataset.visible === 'true' && box.width > 0;
    return onScreen && !prefersReducedMotion() ? box : null;
  }

  function apply() {
    const { t } = at;
    const words = root.querySelectorAll<HTMLElement>('.person-title, .person-body, .person-close');
    const picture = root.querySelector<HTMLImageElement>('[data-portrait] :is(img, video)')!;
    if (t === 1 || !from) {
      root.style.transform = '';
      root.style.opacity = from ? '' : String(t);
      picture.removeAttribute('style');
      words.forEach((element) => (element.style.opacity = ''));
      return;
    }
    const screen = { x: 0, y: 0, width: root.offsetWidth, height: root.offsetHeight };
    const start = expandFrom(from, screen);
    const scaleX = start.scaleX + (1 - start.scaleX) * t;
    const scaleY = start.scaleY + (1 - start.scaleY) * t;
    root.style.opacity = '';
    root.style.transform = `translate(${start.x * (1 - t)}px, ${start.y * (1 - t)}px) scale(${scaleX}, ${scaleY})`;

    // Undo the stretch, so the portrait always covers the growing frame at its own proportions.
    const natural = { width: picture.naturalWidth || 4, height: picture.naturalHeight || 3 };
    const full = cover(natural, screen);
    const now = cover(natural, { width: screen.width * scaleX, height: screen.height * scaleY });
    const size = now.width / full.width;
    Object.assign(picture.style, {
      position: 'absolute',
      left: `${(screen.width - full.width) / 2}px`,
      top: `${(screen.height - full.height) / 2}px`,
      width: `${full.width}px`,
      height: `${full.height}px`,
      transform: `scale(${size / scaleX}, ${size / scaleY})`,
    });
    words.forEach((element) => (element.style.opacity = String(clamp((t - 0.55) / 0.45))));
  }

  function animate(to: 0 | 1, done: () => void) {
    tween?.kill();
    const distance = Math.abs(to - at.t);
    const full = from ? 0.6 : 0.2;
    tween = gsap.to(at, {
      t: to,
      duration: Math.max(0.15, full * distance),
      // From a standstill, ease both ends. When turned around midway, answer at once.
      ease: distance === 1 ? 'power3.inOut' : 'power3.out',
      onUpdate: apply,
      onComplete: done,
    });
  }

  function fill(slug: Slug, page: Page) {
    shown = slug;
    root.replaceChildren(document.importNode(page.content, true));
    root.scrollTop = 0;
    stopVideos();
    stopVideos = observeVideos(root);
    root.setAttribute('aria-label', page.title.split(' | ')[0]!);
    document.title = page.title;
  }
  const focusHeading = () => root.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });

  async function show(slug: Slug) {
    wanted = slug;
    let page: Page;
    try {
      page = await load(slug);
    } catch {
      location.assign(url(slug));
      return;
    }
    if (wanted !== slug) return;
    story.pause(); // Saves the position in the story's own history entry, so before adding another.
    if (personIn(history.state) !== slug) history.pushState({ person: slug }, '', url(slug));
    if (shown !== slug) {
      tween?.kill();
      at.t = 0;
      fill(slug, page);
    }
    from = measure(slug);
    setState('opening');
    apply();
    focusHeading();
    animate(1, () => setState('open'));
  }

  function hide() {
    wanted = null;
    if (shown === null) return;
    const slug = shown;
    from = measure(slug);
    setState('closing');
    document.title = storyTitle;
    story.resume();
    animate(0, () => {
      shown = null;
      setState('closed');
      stopVideos();
      root.replaceChildren();
      root.removeAttribute('style');
      if (from || prefersReducedMotion()) cardOf(slug).focus({ preventScroll: true });
    });
  }

  async function change(slug: Slug) {
    wanted = slug;
    let page: Page;
    try {
      page = await load(slug);
    } catch {
      location.assign(url(slug));
      return;
    }
    if (wanted !== slug) return;
    history.replaceState({ person: slug }, '', url(slug));
    await gsap.to(root, { opacity: 0, duration: 0.15, ease: 'power2.out' });
    if (wanted !== slug) return;
    fill(slug, page);
    focusHeading();
    gsap.to(root, { opacity: 1, duration: 0.25, ease: 'power2.out', clearProps: 'opacity' });
  }

  function close() {
    if (leaving || personIn(history.state) === null) return;
    leaving = true;
    history.back();
  }

  addEventListener('popstate', (event) => {
    leaving = false;
    const slug = personIn(event.state);
    if (slug) void show(slug);
    else hide();
  });
  addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && wanted) close();
  });
  root.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    const link = (event.target as Element).closest<HTMLElement>('[data-close], [data-next]');
    if (!link) return;
    event.preventDefault();
    if (link.dataset.next) void change(link.dataset.next);
    else close();
  });
  document.querySelectorAll<HTMLElement>('[data-person-link]').forEach((card) => {
    const slug = card.dataset.personLink!;
    const prepare = () => void load(slug).catch(() => {});
    card.addEventListener('pointerenter', prepare);
    card.addEventListener('focus', prepare);
  });

  return {
    open(slug) {
      if (wanted !== slug) void show(slug);
    },
    close,
  };
}
