/** Plays the clips inside root while they are in view. The returned function pauses them all. */
export function observeVideos(root: HTMLElement): () => void {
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
