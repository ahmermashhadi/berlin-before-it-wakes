import gsap from 'gsap';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import type { Chapter } from '../content/types.ts';
import { chapterAt, clamp, positionAt } from './clock.ts';
import { prefersReducedMotion } from './env.ts';
import { lines } from './lines.ts';
import { loadPosters, observeVideos } from './video.ts';

export type ChapterMotion = { enter?(): void; leave?(): void; update(progress: number): void; destroy(): void };
export type Story = {
  register(id: string, mount: (stage: HTMLElement) => ChapterMotion, options?: { handover: 'fade' | 'none' }): void;
  jumpTo(minute: number, how: 'fade' | 'instant'): void;
  onChapter(callback: (id: string) => void): () => void;
  /** Runs once, as soon as the reader is one chapter away. */
  onNear(id: string, callback: () => void): void;
  /** Runs whenever the position changes, in screen heights. */
  onPosition(callback: (position: number) => void): void;
  /** Moves forward by itself, in screen heights a second, and never past `until`. A speed of 0 stops it. */
  glide(speed: number, until: number): void;
  pause(): void;
  resume(): void;
};

/** Runs several motions on one stage. */
export const together =
  (...mounts: ((stage: HTMLElement) => ChapterMotion)[]) =>
  (stage: HTMLElement): ChapterMotion => {
    const all = mounts.map((mount) => mount(stage));
    return {
      enter: () => all.forEach((motion) => motion.enter?.()),
      leave: () => all.forEach((motion) => motion.leave?.()),
      update: (progress) => all.forEach((motion) => motion.update(progress)),
      destroy: () => all.forEach((motion) => motion.destroy()),
    };
  };

/** Length of the cross-fade into the next chapter, in screen heights. */
const HANDOVER = 0.2;

type Act = {
  id: string;
  stage: HTMLElement;
  words: HTMLElement;
  start: number;
  screens: number;
  fades: boolean;
  visible: boolean;
  local: number;
  showLines: (progress: number) => void;
  stopVideos?: () => void;
  motion?: ChapterMotion;
};

export function createStory(chapters: Chapter[]): Story {
  const ruler = document.querySelector<HTMLElement>('.stage-ruler')!;
  const cover = document.querySelector<HTMLElement>('[data-cover]')!;
  let start = 0;
  const acts: Act[] = chapters.map((chapter) => {
    const stage = document.querySelector<HTMLElement>(`[data-chapter="${chapter.id}"] .stage`)!;
    const act: Act = { id: chapter.id, stage, words: stage.querySelector<HTMLElement>('.words')!, start, screens: chapter.screens, fades: true, visible: false, local: NaN, showLines: lines(stage) };
    start += chapter.screens;
    return act;
  });

  const lenis = prefersReducedMotion() ? null : new Lenis({ autoRaf: false, lerp: 0.12 });
  const chapterListeners = new Set<(id: string) => void>();
  const positionListeners = new Set<(position: number) => void>();
  const nearListeners = new Map<string, (() => void)[]>();

  let screen = ruler.getBoundingClientRect().height;
  let position = scrollY / screen;
  let active = -1;
  let paused = false;
  let saving = 0;
  let gliding: { speed: number; until: number } | null = null;

  // The position is kept in the history entry, in screen heights. The browser would restore
  // pixels, which mean another minute once the screen has changed size.
  history.scrollRestoration = 'manual';
  function save() {
    clearTimeout(saving);
    saving = 0;
    history.replaceState({ ...history.state, position }, '');
  }

  function setVisible(act: Act, visible: boolean) {
    if (act.visible === visible) return;
    act.visible = visible;
    act.stage.dataset.visible = String(visible);
    if (visible) {
      act.stopVideos = observeVideos(act.stage);
      act.motion?.enter?.();
    } else {
      act.stopVideos?.();
      act.motion?.leave?.();
    }
  }

  function render() {
    const { chapter, progress } = chapterAt(position, chapters);
    const index = chapters.indexOf(chapter);
    const current = acts[index]!;
    const left = (1 - progress) * current.screens;
    const handover = index === acts.length - 1 ? 0 : current.fades ? clamp(1 - left / HANDOVER) : Number(progress > 0.4);

    // Laid out first, so chapters can measure themselves when they appear.
    if (index !== active)
      acts.forEach((act, i) => {
        const near = Math.abs(i - index) <= 1;
        act.stage.dataset.near = String(near);
        if (near) loadPosters(act.stage);
      });
    acts.forEach((act, i) => {
      setVisible(act, i === index || (i === index + 1 && handover > 0));
      const local = clamp((position - act.start) / act.screens);
      if (local === act.local) return;
      act.local = local;
      act.showLines(local);
      act.motion?.update(local);
    });
    current.stage.style.opacity = String(current.fades ? 1 - handover : 1);
    const next = acts[index + 1];
    if (next) next.stage.style.opacity = '1';
    if (current.fades) {
      // One chapter's words are gone before the next chapter's arrive.
      current.words.style.opacity = String(1 - clamp(handover / 0.45));
      if (next) next.words.style.opacity = String(clamp((handover - 0.5) / 0.5));
    } else if (next) next.words.style.opacity = '1';

    if (index !== active) {
      active = index;
      for (let i = 0; i <= Math.min(index + 1, acts.length - 1); i++) {
        const waiting = nearListeners.get(acts[i]!.id);
        nearListeners.delete(acts[i]!.id);
        waiting?.forEach((callback) => callback());
      }
      chapterListeners.forEach((callback) => callback(current.id));
    }
    positionListeners.forEach((callback) => callback(position));
  }

  function moveTo(target: number) {
    position = target;
    const y = target * screen;
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else scrollTo({ top: y, behavior: 'instant' });
    render();
  }

  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add((time, elapsed) => {
    lenis?.raf(time * 1000);
    if (paused) return;
    if (gliding) {
      moveTo(Math.min(gliding.until, position + (gliding.speed * Math.min(elapsed, 100)) / 1000));
      if (position >= gliding.until) gliding = null;
      saving ||= window.setTimeout(save, 400);
      return;
    }
    const now = scrollY / screen;
    if (now === position) return;
    position = now;
    render();
    saving ||= window.setTimeout(save, 400); // Browsers limit how often the history may change.
  });

  // The reader's own scrolling always wins.
  addEventListener('wheel', () => (gliding = null), { passive: true });

  let width = innerWidth;
  addEventListener('resize', () => {
    const height = ruler.getBoundingClientRect().height;
    if (height === screen && innerWidth === width) return;
    width = innerWidth;
    // Scenes may measure the screen, so each one draws itself again although the position is the same.
    acts.forEach((act) => (act.local = NaN));
    if (height === screen) return render();
    screen = height;
    lenis?.resize();
    moveTo(position);
  });

  // Phones often close a page without the first of these.
  for (const type of ['beforeunload', 'pagehide'])
    addEventListener(type, () => {
      if (!paused) save();
    });

  const saved: unknown = history.state?.position;
  if (typeof saved === 'number') {
    moveTo(saved);
    // An address such as /#0615 makes the browser jump there once more when loading ends.
    if (document.readyState !== 'complete') addEventListener('load', () => requestAnimationFrame(() => moveTo(saved)), { once: true });
  } else render();
  document.documentElement.dataset.ready = 'true';

  return {
    register(id, mount, options) {
      const act = acts.find((candidate) => candidate.id === id)!;
      act.fades = options?.handover !== 'none';
      act.motion = mount(act.stage);
      if (act.visible) act.motion.enter?.();
      act.motion.update(act.local);
      render();
    },
    jumpTo(minute, how) {
      gliding = null;
      const target = positionAt(minute, chapters);
      gsap.killTweensOf(cover);
      if (how === 'instant') {
        gsap.set(cover, { opacity: 0 });
        moveTo(target);
        save();
        return;
      }
      gsap
        .timeline()
        .to(cover, { opacity: 1, duration: 0.2, ease: 'power2.out' })
        .add(() => {
          moveTo(target);
          if (!paused) save(); // A person opened meanwhile has a history entry of its own.
        })
        .to(cover, { opacity: 0, duration: 0.3, ease: 'power2.out' });
    },
    onChapter(callback) {
      chapterListeners.add(callback);
      callback(acts[active]!.id);
      return () => chapterListeners.delete(callback);
    },
    onNear(id, callback) {
      if (acts.findIndex((act) => act.id === id) <= active + 1) callback();
      else nearListeners.set(id, [...(nearListeners.get(id) ?? []), callback]);
    },
    onPosition(callback) {
      positionListeners.add(callback);
      callback(position);
    },
    glide(speed, until) {
      gliding = speed > 0 && position < until ? { speed, until } : null;
    },
    pause() {
      gliding = null;
      if (!paused) save();
      paused = true;
      lenis?.stop();
    },
    resume() {
      paused = false;
      lenis?.start();
    },
  };
}
