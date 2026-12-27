import { bread as sets } from '../../content/berlin/chapters.ts';
import { clamp } from '../../lib/clock.ts';
import { prefersReducedMotion } from '../../lib/env.ts';
import type { ChapterMotion, Story } from '../../lib/story.ts';
import { frameIndex, loadOrder, nearestLoaded } from './frames.ts';

/** The lit window takes up a fifth of the house front picture. */
const WINDOW = 0.2;
/** The window fills the screen after this much of the chapter. The hands start to move then. */
const ARRIVAL = 0.25;
const REQUESTS = 6;

export const bread = (story: Story) => (stage: HTMLElement): ChapterMotion =>
  prefersReducedMotion() ? stills(stage) : frames(stage, story);

function stills(stage: HTMLElement): ChapterMotion {
  const bakery = stage.querySelector<HTMLElement>('[data-bakery]')!;
  const pictures = [...stage.querySelectorAll<HTMLElement>('[data-still]')];
  return {
    update(progress) {
      bakery.style.opacity = String(clamp((progress - 0.02) / 0.05));
      pictures[1]!.style.opacity = String(clamp((progress - 0.4) / 0.08));
      pictures[2]!.style.opacity = String(clamp((progress - 0.7) / 0.08));
    },
    destroy() {},
  };
}

function frames(stage: HTMLElement, story: Story): ChapterMotion {
  const bakery = stage.querySelector<HTMLElement>('[data-bakery]')!;
  const house = stage.querySelector<HTMLElement>('.plate')!;
  const canvas = stage.querySelector<HTMLCanvasElement>('[data-frames]')!;
  const context = canvas.getContext('2d')!;
  const set = matchMedia('(max-width: 640px)').matches ? sets.phone : sets.desktop;
  const images = new Map<number, HTMLImageElement>();
  const loaded = new Set<number>();
  let wanted = 0;
  let drawn: number | null = null;

  function draw() {
    const index = nearestLoaded(wanted, loaded);
    if (index === null || index === drawn || !canvas.width) return;
    drawn = index;
    const scale = Math.max(canvas.width / set.width, canvas.height / set.height);
    const width = set.width * scale;
    const height = set.height * scale;
    context.drawImage(images.get(index)!, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  }

  function fit() {
    const ratio = Math.min(devicePixelRatio, 2);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (!width || (width === canvas.width && height === canvas.height)) return;
    canvas.width = width;
    canvas.height = height;
    drawn = null;
    draw();
  }

  story.onNear('0530', () => {
    const queue = loadOrder(set.count);
    const work = async () => {
      for (let index = queue.shift(); index !== undefined; index = queue.shift()) {
        const image = new Image();
        image.src = `${set.path}/${String(index).padStart(3, '0')}.webp`;
        try {
          await image.decode();
        } catch {
          continue; // The nearest loaded frame stands in for a missing one.
        }
        images.set(index, image);
        loaded.add(index);
        canvas.dataset.loaded = String(loaded.size);
        draw();
      }
    };
    for (let i = 0; i < REQUESTS; i++) void work();
  });
  addEventListener('resize', fit);

  return {
    enter: fit,
    update(progress) {
      const arrival = clamp(progress / ARRIVAL);
      const scale = WINDOW + (1 - WINDOW) * arrival * arrival;
      bakery.style.transform = `scale(${scale})`;
      house.style.transform = `scale(${scale / WINDOW})`;
      wanted = frameIndex((progress - ARRIVAL) / (1 - ARRIVAL), set.count);
      draw();
    },
    destroy: () => removeEventListener('resize', fit),
  };
}
