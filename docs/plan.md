# Berlin Before It Wakes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the 04:00 to 07:00 scroll story of Berlin, with four person pages and an about page, working end to end on placeholder media.

**Architecture:** A static Astro site. Without JavaScript, chapters are normal full-height sections. With it, their stages stack in one fixed layer, the sections become spacers of the right length, and a small runtime turns scroll into per-chapter progress and a clock time. People open as an overlay that loads the same HTML their own page serves, so direct links and the overlay share one source.

**Tech Stack:** Astro 7.5.3, GSAP 3.15.1, Lenis 1.3.32, TypeScript 6.0.3, plain CSS, sharp 0.35.6 (scripts), Vitest 5.1.2, Playwright 1.66.1

**Spec:** `docs/design.md` (copied in Task 1 from `~/Developer/studio/ideas/berlin-before-it-wakes-design.md`)

## Global Constraints

- Project root: `~/Developer/studio/active/berlin-before-it-wakes/`, its own git repository. All paths below are relative to it.
- TypeScript stays at 6.0.3: `@astrojs/check` 0.9.12 accepts only `^5.0.0 || ^6.0.0`.
- No WebGL, no 3D, no React, no analytics, no cookies, no contact form.
- Animate only `transform` and `opacity`. The bread canvas is the only exception. No color, blur or size animation.
- No scroll snapping. Phones keep native touch scrolling. Stages use `100svh`.
- Hover and cursor effects only inside `(hover: hover) and (pointer: fine)`.
- Reduced motion: Lenis off, no parallax or cursor glow, chapters cross-fade, bread shows three stills, clock steps by chapter.
- Press feedback: `scale(0.97)`, 100 to 160 ms, `cubic-bezier(0.23, 1, 0.32, 1)`.
- Before first view: 1.5 MB desktop, 800 KB phone. Bread: 120 frames and 8 MB desktop, 60 frames and 3 MB phone.
- Colors: deep blue, lamp orange, pale morning. No neon.
- All visible text and media paths live in `src/content/`. Text over footage has a gradient behind it.
- Without JavaScript, every chapter's text and links remain readable.

## Review Focus

1. **Rotating or resizing mid-story:** the reader stays at the same clock minute. (Task 3)
2. **Clicking twice, or reopening while a portrait is still closing:** exactly one overlay, and it ends in the last requested state. (Task 7)
3. **Bread frames failing or arriving out of order:** the nearest loaded frame shows; the canvas is never blank. (Task 6)
4. **Browser Forward after Back:** the person reopens. (Task 7)
5. **Unknown link such as `/#9999`:** the story opens at 04:00 without an error. (Task 3)

## File Map

| Path | Responsibility |
|---|---|
| `src/content/chapters.ts`, `src/content/people.ts` | Text, times, lengths, media paths |
| `src/lib/clock.ts` | Pure scroll-to-time math |
| `src/lib/story.ts` | Scroll runtime: progress, active chapter, jumps |
| `src/lib/env.ts` | Reduced motion and pointer checks |
| `src/chapters/<slug>/` | `Chapter.astro`, `motion.ts`, `style.css`, `media/` per chapter |
| `src/components/` | `Clock.astro`, `Media.astro`, `Glow.astro`, `Sound.astro`, `PersonView.astro` |
| `src/people/overlay.ts` | Open, close, reverse, history |
| `src/pages/` | `index.astro`, `people/[slug].astro`, `about.astro` |
| `scripts/` | `placeholders.ts`, `check-budgets.ts` |
| `tests/unit/`, `tests/e2e/` | Vitest and Playwright |

---

### Task 1: Project and readable story

**Files:**
- Create: project config, `src/content/chapters.ts`, `src/content/people.ts`, `src/layouts/Base.astro`, `src/components/Media.astro`, `src/components/PersonView.astro`, `src/pages/*`, `src/chapters/*/Chapter.astro`, `scripts/placeholders.ts`, `docs/design.md`, `docs/plan.md`, `README.md`
- Test: `tests/unit/content.test.ts`, `tests/e2e/pages.spec.ts`

**Interfaces, produces:**

```ts
type Media = { kind: 'image' | 'video'; src: string; alt: string; poster?: string };
type ChapterId = '0400' | '0420' | '0445' | '0530' | '0615' | '0650' | '0700';
type Chapter = { id: ChapterId; slug: string; title: string; startMinute: number; screens: number; lines: string[]; media: Media[] };
type Person = { slug: 'driver' | 'florist' | 'baker' | 'sweeper'; name: string; role: string; text: string; portrait: Media; media: Media[] };
export const chapters: Chapter[];  // chapters.ts
export const people: Person[];     // people.ts
```

- [ ] **Step 1:** Create the Astro project (minimal template, strict TypeScript) with the pinned versions above and `@fontsource/barlow-condensed` 6.0.1, weights 500 and 600. Add scripts `dev`, `build`, `check`, `test`, `e2e`, `placeholders`, `budgets`. Run `git init`. Copy in the design and this plan.
- [ ] **Step 2:** Write failing unit tests for the content:

```ts
expect(chapters.map(c => [c.slug, c.startMinute, c.screens])).toEqual([
  ['empty', 240, 2.5], ['first-train', 260, 1.5], ['market', 285, 3], ['bread', 330, 4],
  ['the-early', 375, 3], ['sunrise', 410, 2.5], ['awake', 420, 1.5]]);
expect(people.map(p => p.slug)).toEqual(['driver', 'florist', 'baker', 'sweeper']);
for (const p of people) { expect(p.media.length).toBeGreaterThanOrEqual(3); expect(p.media.length).toBeLessThanOrEqual(5); }
```

- [ ] **Step 3:** Run `npm test`. Expected: FAIL, content modules missing.
- [ ] **Step 4:** Write the content files. Copy is short, plain English, clearly draft; names are placeholders such as "The baker", never invented real people.
- [ ] **Step 5:** Write `scripts/placeholders.ts` using sharp: labelled images in the chapter's colors, plus bread frames at 1600x900 (120) and 800x1000 (60) as WebP. Clips use a still image until real video exists; `Media.astro` already renders both kinds, with video muted, inline and `preload="none"`.
- [ ] **Step 6:** Build the six pages. Each chapter is `<section id="0530" data-chapter="0530" style="--screens:4">` holding one `.stage` of at least `100svh`, in normal flow. Credits follow the last chapter in a one-screen `footer`, so the story can scroll its full 18 screens. Person pages render `PersonView.astro` inside `<main data-person="baker">`, with a next-person link.
- [ ] **Step 7:** Write `pages.spec.ts`: all six URLs return 200 with one `h1`; with JavaScript disabled, `/` shows all seven chapter titles and four person links.
- [ ] **Step 8:** Run `npm run check && npm test && npm run build && npm run e2e`. Expected: PASS.
- [ ] **Step 9:** Commit: `feat: add readable story, person pages and placeholders`. Add the project to Active in `~/Developer/studio/TRACKER.md`.

### Task 2: Clock math

**Files:** Create `src/lib/clock.ts`. Test `tests/unit/clock.test.ts`.

**Interfaces, produces** (position is measured in screens from the top):

```ts
export function minuteAt(position: number, chapters: Chapter[]): number;
export function positionAt(minute: number, chapters: Chapter[]): number;
export function chapterAt(position: number, chapters: Chapter[]): { chapter: Chapter; progress: number };
export function formatMinute(minute: number): string;  // rounds down
```

- [ ] **Step 1:** Write failing tests:

```ts
expect(minuteAt(0, chapters)).toBe(240);
expect(minuteAt(1.25, chapters)).toBe(250);
expect(minuteAt(2.5, chapters)).toBe(260);
expect(minuteAt(16.5, chapters)).toBe(420);
expect(minuteAt(99, chapters)).toBe(420);   // stops at 07:00
expect(minuteAt(-1, chapters)).toBe(240);   // overscroll
expect(positionAt(330, chapters)).toBe(7);
expect(chapterAt(9, chapters)).toMatchObject({ chapter: { id: '0530' }, progress: 0.5 });
expect(formatMinute(259.9)).toBe('04:19');
expect(formatMinute(420)).toBe('07:00');
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement: linear inside each chapter, clamped at both ends.
- [ ] **Step 4:** Run `npm test`. Expected: PASS. Commit: `feat: map scroll position to story time`.

### Task 3: Scroll runtime, clock and menu

**Files:** Create `src/lib/env.ts`, `src/lib/story.ts`, `src/components/Clock.astro`. Modify `src/pages/index.astro`. Test `tests/e2e/clock.spec.ts`.

**Interfaces, consumes:** everything from Task 2. **Produces:**

```ts
export function prefersReducedMotion(): boolean;   // env.ts
export function hasFinePointer(): boolean;         // env.ts

type ChapterMotion = { enter?(): void; leave?(): void; update(progress: number): void; destroy(): void };
type Story = {
  register(id: ChapterId, mount: (stage: HTMLElement) => ChapterMotion): void;
  jumpTo(minute: number, how: 'fade' | 'instant'): void;
  onChapter(cb: (id: ChapterId) => void): () => void;
  onNear(id: ChapterId, cb: () => void): void;  // fires once, one chapter before
  pause(): void; resume(): void;
};
export function createStory(): Story;
```

- [ ] **Step 1:** Write failing browser tests: the clock reads 04:00 at the top; 05:30 at `/#0530`; goes back when scrolling up; reads the same after a reload; reads 07:00 at the bottom; exactly one stage is visible in the middle of every chapter; `/#9999` reads 04:00 with no console error; resizing 1280x800 to 800x1100 at 05:45 leaves the clock within one minute; the menu opens by click and Enter, closes on Escape, and lists seven chapters.
- [ ] **Step 2:** Run `npm run e2e -- clock`. Expected: FAIL.
- [ ] **Step 3:** Implement `createStory()`. It adds `story-on` to `<html>`: stages become `position: fixed`, sections take `calc(var(--screens) * 100svh)`, and stages outside the current handover get `visibility: hidden`. By default a stage cross-fades into the next over the last 0.2 screens of its chapter; the train replaces that with its wipe. The last stage scrolls away with the footer. Position is `scrollY` divided by the height of a stage, not `innerHeight`. Lenis runs on GSAP's ticker, with touch smoothing off, and is not created under reduced motion. On resize, keep the current minute and scroll to `positionAt(minute)`.
- [ ] **Step 4:** Implement the clock. Pointer jumps fade a cover to opacity 1 in 200 ms, move, and fade out in 300 ms. Keyboard jumps (`event.detail === 0`) are instant. The digits exist in a light and a dark copy, so the change at sunrise is an opacity cross-fade. Digits are `aria-hidden`; the button is named "Chapters".
- [ ] **Step 5:** Under reduced motion the clock shows the current chapter's start time. Add a test: halfway through bread it reads 05:30.
- [ ] **Step 6:** Run `npm run e2e`. Expected: PASS. Commit: `feat: add scroll runtime and story clock`.

### Task 4: Empty street and first train

**Files:** Create `src/components/Glow.astro`, `src/chapters/empty/motion.ts`, `src/chapters/first-train/motion.ts` and their styles. Test `tests/e2e/opening.spec.ts`.

**Interfaces, consumes:** `Story.register`, `ChapterMotion`, `env.ts`. **Produces:**

```ts
export function parallax(stage: HTMLElement): (progress: number) => void;  // src/lib/parallax.ts, reads data-depth
```

- [ ] **Step 1:** Write failing tests: layers with different `data-depth` have different `translateY` halfway through; the glow follows the mouse and lights a window within 160 px (`data-lit="true"`); with a touch device there is no glow and windows light on entering view; with reduced motion no layer has a transform; at the train's midpoint the train covers the full viewport width.
- [ ] **Step 2:** Run `npm run e2e -- opening`. Expected: FAIL.
- [ ] **Step 3:** Implement parallax with 4 layers, moving at most 12% of the stage height. The glow is a radial-gradient image moved with `gsap.quickTo`, 0.5 s.
- [ ] **Step 4:** Implement the train: one strip 300% of the viewport wide, moving right to left, with the market stage visible behind once its tail passes. `ChapterMotion.update` gets the full 0 to 1 across all 1.5 screens. Type travels at 0.8 of its speed. Reduced motion: cross-fade.
- [ ] **Step 5:** Run the tests. Expected: PASS. Commit: `feat: add opening street and train wipe`.

### Task 5: Market

**Files:** Create `src/chapters/market/motion.ts` and style. Test `tests/e2e/market.spec.ts`.

**Interfaces, consumes:** `parallax()`, `Media.astro`, `Story.register`.

- [ ] **Step 1:** Write failing tests: at least eight items; two items with different depth move different distances; videos play only while in view; no horizontal page scroll at 375 px wide.
- [ ] **Step 2:** Run `npm run e2e -- market`. Expected: FAIL.
- [ ] **Step 3:** Implement a scattered grid. Items enter from `scale(0.95)` and opacity 0, 60 ms apart. Mouse hover lifts an item by `scale(1.02)`. A video observer plays and pauses clips; it lives in `src/lib/video.ts` as `observeVideos(root: HTMLElement): () => void` for later chapters.
- [ ] **Step 4:** Run the tests. Expected: PASS. Commit: `feat: add flower market chapter`.

### Task 6: Bread

**Files:** Create `src/chapters/bread/frames.ts`, `src/chapters/bread/motion.ts` and style. Test `tests/unit/frames.test.ts`, `tests/e2e/bread.spec.ts`.

**Interfaces, produces:**

```ts
export function frameIndex(progress: number, count: number): number;
export function nearestLoaded(index: number, loaded: ReadonlySet<number>): number | null;
```

- [ ] **Step 1:** Write failing unit tests:

```ts
expect(frameIndex(0, 120)).toBe(0);
expect(frameIndex(1, 120)).toBe(119);
expect(frameIndex(1.2, 120)).toBe(119);
expect(nearestLoaded(50, new Set([0, 40, 70]))).toBe(40);
expect(nearestLoaded(50, new Set())).toBeNull();
```

- [ ] **Step 2:** Write failing browser tests: no frame is requested at 04:00; requests begin at the market; a 375 px viewport requests only the 60-frame set; with half the frame requests blocked the canvas still shows an image; reduced motion shows three stills and requests no frames.
- [ ] **Step 3:** Run both. Expected: FAIL.
- [ ] **Step 4:** Implement. Progress 0 to 0.25 scales the lit window to fill the stage; 0.25 to 1 drives the frames. The first frame is a normal image beneath the canvas. Load every eighth frame first, then fill the gaps, six requests at a time, starting from `onNear('0530')`. Draw only when the frame changes. Cap canvas pixel ratio at 2.
- [ ] **Step 5:** Run both. Expected: PASS. Commit: `feat: add frame-by-frame bread chapter`.

### Task 7: The early, and opening a person

**Files:** Create `src/people/overlay.ts`, `src/people/geometry.ts`, `src/chapters/the-early/motion.ts` and style. Test `tests/unit/geometry.test.ts`, `tests/e2e/people.spec.ts`.

**Interfaces, consumes:** `Story.pause/resume`, `PersonView.astro` markup under `main[data-person]`. **Produces:**

```ts
type Box = { x: number; y: number; width: number; height: number };
export function expandFrom(card: Box, screen: Box): { x: number; y: number; scaleX: number; scaleY: number };
export function createOverlay(story: Story): { open(slug: Person['slug'], card: HTMLElement): void; close(): void };
```

- [ ] **Step 1:** Write a failing unit test: `expandFrom({x:100,y:200,width:300,height:400}, {x:0,y:0,width:1200,height:800})` equals `{x:100,y:200,scaleX:0.25,scaleY:0.5}`.
- [ ] **Step 2:** Write failing browser tests: clicking the baker shows the overlay and `/people/baker`; Back closes it with the clock at the same minute; Forward reopens it; Escape closes it; focus moves into the overlay and returns to the card; Escape 100 ms after opening reverses it; two quick clicks give one overlay; the next-person link changes person, and one Back returns to the story; a blocked request falls back to the normal page; Cmd-click opens a new tab.
- [ ] **Step 3:** Run both. Expected: FAIL.
- [ ] **Step 4:** Implement. The full-screen frame starts at `expandFrom(...)` with origin `0 0` and animates to identity over 0.6 s, `power3.inOut`; the image inside gets the inverse scale each frame so it never looks stretched. One reversible GSAP timeline serves open and close. Measure the card again before closing.
- [ ] **Step 5:** Implement history: opening pushes `{ person: slug }`; next person replaces it; closing calls `history.back()`. Load content by fetching the person's page and taking `main[data-person]`. The rest of the page is `inert` while open.
- [ ] **Step 6:** Reduced motion: 200 ms cross-fade. Run both. Expected: PASS. Commit: `feat: open people from their portraits`.

### Task 8: Sunrise, awake and sound

**Files:** Create `src/chapters/sunrise/motion.ts`, `src/chapters/awake/motion.ts`, `src/components/Sound.astro`, `src/lib/ambience.ts`. Test `tests/unit/ambience.test.ts`, `tests/e2e/ending.spec.ts`.

**Interfaces, produces:**

```ts
export function gains(chapterIndex: number, progress: number): number[];  // one gain per chapter
```

- [ ] **Step 1:** Write failing unit tests: `gains(2, 0.5)` is 1 at index 2 and 0 elsewhere; `gains(2, 1)` is 0.5 at indexes 2 and 3; every result adds up to 1.
- [ ] **Step 2:** Write failing browser tests: the day layer is at opacity 0 when sunrise starts, 1 at its end, and between 0.4 and 0.6 halfway; the clock's dark copy is visible at 07:00; the last line and credits link are reachable; sound is off on load, no audio is requested before the button is pressed, and its state is exposed with `aria-pressed`.
- [ ] **Step 3:** Run both. Expected: FAIL.
- [ ] **Step 4:** Implement. Day fades evenly across the chapter. The last 10% of each chapter cross-fades sound to the next. Placeholder ambience is quiet generated noise, added to `scripts/placeholders.ts`, 10 s mono per chapter.
- [ ] **Step 5:** Run both. Expected: PASS. Commit: `feat: add sunrise, ending and ambience`.

### Task 9: Limits, browsers and polish

**Files:** Create `scripts/check-budgets.ts`, `tests/e2e/budget.spec.ts`. Modify `playwright.config.ts`, `README.md`.

- [ ] **Step 1:** Write `check-budgets.ts`: exits 1 if there are not exactly 120 and 60 bread frames, or their folders exceed 8 MB and 3 MB.
- [ ] **Step 2:** Write `budget.spec.ts`: bytes transferred before the `load` event at `/` stay under 1.5 MB at 1440x900 and 800 KB at 390x844.
- [ ] **Step 3:** Ask the user before downloading the Firefox and WebKit test browsers. Then run every browser test in Chromium, Firefox and WebKit. Expected: PASS.
- [ ] **Step 4:** Record a full scroll at 4x CPU slowdown. Expected: no task over 50 ms while scrolling. Fix by cause, following `animation-performance`.
- [ ] **Step 5:** Run the `break-ui` skill on person pages and the clock menu: long names, missing media, one-line text. Fix what fails.
- [ ] **Step 6:** Ask the user to scroll the site on a real phone, and in Safari. Check the address bar, tap response, bread and portraits. Record the results in `README.md`.
- [ ] **Step 7:** Document in `README.md` how to replace footage per chapter. Commit: `chore: enforce limits and document footage swaps`. Update the tracker.
