import { prefersReducedMotion } from './env.ts';

/** Browsers fetch every poster at once, even hidden ones, so far away clips keep theirs in data-poster. */
export function loadPosters(root: HTMLElement) {
  root.querySelectorAll<HTMLVideoElement>('video[data-poster]').forEach((video) => {
    video.poster = video.dataset.poster!;
    video.removeAttribute('data-poster');
  });
}

/** Plays the clips inside root while they are in view. The returned function pauses them all. With reduced motion only the posters show. */
export function observeVideos(root: HTMLElement): () => void {
  loadPosters(root);
  if (prefersReducedMotion()) return () => {};
  const videos = [...root.querySelectorAll('video')];
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const video = target as HTMLVideoElement;
      if (isIntersecting) video.play().catch(() => {}); // Refused autoplay leaves the poster showing.
      else video.pause();
    }
  });
  videos.forEach((video) => observer.observe(video));
  return () => {
    observer.disconnect();
    videos.forEach((video) => video.pause());
  };
}
