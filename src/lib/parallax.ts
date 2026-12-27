import { prefersReducedMotion } from './env.ts';

/** The nearest layer travels this far over a whole chapter, in percent of the screen height. */
const RANGE = 12;

/** Moves every [data-depth] layer. Depth 0 stands still, depth 1 moves the most. */
export function parallax(stage: HTMLElement): (progress: number) => void {
  if (prefersReducedMotion()) return () => {};
  const layers = [...stage.querySelectorAll<HTMLElement>('[data-depth]')].map((layer) => ({ layer, depth: Number(layer.dataset.depth) }));
  return (progress) => {
    for (const { layer, depth } of layers) layer.style.transform = `translateY(${(0.5 - progress) * depth * RANGE}svh)`;
  };
}
