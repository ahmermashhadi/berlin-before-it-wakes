import { clamp } from './clock.ts';
import { prefersReducedMotion } from './env.ts';

/** Shows a chapter's lines one after another. The last one stays. */
export function lines(stage: HTMLElement): (progress: number) => void {
  const title = stage.querySelector<HTMLElement>('.words h2')!;
  const all = [...stage.querySelectorAll<HTMLElement>('[data-line]')];
  const from = Number(stage.dataset.linesFrom ?? 0);
  const still = prefersReducedMotion();
  const fade = 0.14;

  return (progress) => {
    const begun = from === 0 ? 1 : clamp((progress - from + 0.05) / 0.05);
    title.style.opacity = String(begun);
    const at = clamp((progress - from) / (1 - from)) * all.length;
    all.forEach((line, i) => {
      const shown = i === 0 ? begun : clamp((at - i) / fade);
      const gone = i === all.length - 1 ? 0 : clamp((at - (i + 1 - fade)) / fade);
      line.style.opacity = String(shown * (1 - gone));
      if (!still) line.style.transform = `translateY(${(1 - shown) * 28 - gone * 28}px)`;
    });
  };
}
