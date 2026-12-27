import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';
import Media from '../../src/components/Media.astro';

const media = { kind: 'video', src: '/clip.mp4', poster: '/clip.webp', alt: 'A clip' } as const;
const render = async (eager: boolean) => (await AstroContainer.create()).renderToString(Media, { props: { media, eager } });

test('a clip further down does not ask for its poster yet', async () => {
  const html = (await render(false)).replace(/<noscript>.*<\/noscript>/s, '');
  expect(html).toContain('data-poster="/clip.webp"');
  expect(html).not.toMatch(/\sposter=/);
});

test('without JavaScript the poster is still there', async () => {
  expect(await render(false)).toMatch(/<noscript>\s*<img src="\/clip\.webp" alt="A clip"/);
});

test('an eager clip shows its poster straight away', async () => {
  expect(await render(true)).toMatch(/\sposter="\/clip\.webp"/);
});
