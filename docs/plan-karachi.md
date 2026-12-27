# Karachi, Night to Night Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add `/karachi`, a 24-hour scroll story in twelve chapters with four person pages, on the engine that runs Berlin, using placeholder media.

**Architecture:** Everything the engine now imports from Berlin becomes one `City` object that is passed in. Scenes stay in `src/chapters/`; each takes its chapter as a prop, so Karachi reuses four of Berlin's and adds six. The clock counts minutes past midnight without wrapping (04:45 the next night is 1725) and only the display wraps.

**Tech Stack:** Unchanged: Astro 7.5.3, GSAP 3.15.1, Lenis 1.3.32, TypeScript 6.0.3, plain CSS, sharp 0.35.6 (scripts), Vitest 5.1.2, Playwright 1.66.1 with installed Chrome. No new packages.

**Spec:** `docs/design-karachi.md`, which builds on `docs/design.md`

## Global Constraints

- Work on branch `build/karachi`. Merge only when the user says so.
- Berlin's addresses, behavior and looks do not change. In its existing tests only imports, argument lists and file paths may change. Expected values may not.
- Animate only `transform` and `opacity`. No WebGL, no 3D, no scroll snapping, no new libraries.
- Reduced motion: Lenis off, no travel or zoom, the still versions named in the design, clock steps by chapter.
- Hover and cursor effects only inside `(hover: hover) and (pointer: fine)`.
- Before first view: 1.5 MB desktop, 800 KB phone. All Karachi pictures together: 6 MB, which satisfies the phone limit and the 12 MB desktop limit. Sound is not counted.
- Karachi's media is in `public/media/karachi/`. Berlin's files stay where they are.
- Text over pictures has a gradient behind it. Hot pink is never used for text.
- The recorded call to prayer is not used, not even as a stand-in sound.
- Without JavaScript every chapter's text, picture and links are readable.
- All visible text and media paths live in `src/content/`.

## Review Focus

1. **Reload, Back or rotation after midnight:** the reader returns to the same minute, not to the first 04:45. (Tasks 2 and 3)
2. **Letting go of "Hold to pour" anywhere else:** outside the button, by switching tabs, or with a second finger, the page stops at once. (Task 6)
3. **Start now around 04:45 and from another time zone:** it lands on the right moment of the day. (Task 11)
4. **Jumping from night to noon and back:** the clock's ink and the shades are right at once. (Tasks 2 and 9)
5. **Closing a person in one city:** never leads to the other city. (Task 3)

## Chapter table

Used by every task. Lengths are in screen heights. "From" is the position where the chapter starts.

| Id | Slug | Start minute | From | Screens | Scene folder | Tone |
|---|---|---|---|---|---|---|
| `0445` | before | 285 | 0 | 2.5 | `empty` (shared) | night |
| `0508` | the-call | 308 | 2.5 | 2.5 | `the-call` | night |
| `0525` | harbour | 325 | 5 | 3 | `market` (shared) | night |
| `0542` | chai | 342 | 8 | 2.5 | `chai` | night |
| `0612` | sunrise | 372 | 10.5 | 2.5 | `sunrise` (shared) | turning |
| `0800` | the-bride | 480 | 13 | 3 | `the-bride` | day |
| `1100` | white-heat | 660 | 16 | 2 | `white-heat` | noon |
| `1630` | tape-ball | 990 | 18 | 2 | `tape-ball` | day |
| `1820` | sea-view | 1100 | 20 | 2.5 | `sunrise` (shared, reversed) | turning |
| `2100` | burns-road | 1260 | 22.5 | 3 | `burns-road` | bulbs |
| `0100` | the-four | 1500 | 25.5 | 3 | `the-early` (shared) | night |
| `again` | again | 1725 | 28.5 | 1 | `empty` (shared) | night |

Pace points, as `[progress, minute]`. All other chapters run evenly.

- `0612`: `[0, 372] [0.5, 385.5] [0.85, 400] [1, 480]`
- `1820`: `[0, 1100] [0.5, 1135.5] [0.85, 1160] [1, 1260]`

## File Map

| Path | Responsibility |
|---|---|
| `src/content/types.ts` | `Media`, `Chapter`, `Person`, `City` |
| `src/content/berlin/`, `src/content/karachi/` | `index.ts` (the `City`), `chapters.ts`, `people.ts`, `windows.ts` |
| `src/lib/clock.ts` | Scroll to minutes, with pace; display wraps at midnight |
| `src/lib/light.ts` | Night or day ink and shades, from the minute |
| `src/lib/start.ts` | Starts story, clock, light and sound for a city, or leaves the plain page |
| `src/lib/hold.ts`, `src/lib/now.ts`, `src/lib/sun.ts` | Hold to pour, start now, shadow math |
| `src/chapters/<scene>/` | Shared and own scenes |
| `src/components/StoryPage.astro` | The page around the chapters: bar, shades, footer, overlay |
| `src/berlin-page.ts`, `src/karachi-page.ts` | Registers one city's scenes |
| `src/pages/karachi/` | `index.astro`, `people/[slug].astro` |
| `scripts/placeholders/` | `draw.ts` (shared helpers), `berlin.ts`, `karachi.ts` |
| `scripts/measure-scroll.ts` | Frames per second at a 4x slowed processor |
| `tests/looks/berlin.spec.ts` | Berlin's screens against pictures taken before this work |

---

# Step 1: the engine

### Task 1: Berlin becomes one city among others

**Files:**
- Create: `src/content/types.ts`, `src/content/berlin/{index,chapters,people,windows}.ts`, `src/lib/start.ts`, `src/components/StoryPage.astro`, `src/berlin-page.ts`, `scripts/placeholders/{draw,berlin}.ts`, `scripts/measure-scroll.ts`, `tests/looks/berlin.spec.ts`
- Delete: `src/content/{chapters,people,windows}.ts`, `src/story-page.ts` (moved)
- Modify: `story.ts`, `clock-view.ts`, `ambience.ts`, `overlay.ts`, all `src/chapters/*/Chapter.astro`, `ChapterShell.astro`, `Clock.astro`, `PersonView.astro`, both existing pages, `scripts/placeholders.ts`, `scripts/check-budgets.ts`, tests' imports

**Interfaces, produces:**

```ts
type Media = { kind: 'image' | 'video'; src: string; alt: string; poster?: string };
type Tone = 'night' | 'day' | 'noon' | 'bulbs' | 'turning';
type Chapter = {
  id: string; slug: string; title: string; startMinute: number; screens: number;
  lines: string[]; media: Media[]; sound: string;
  tone?: Tone;                              // 'night' when left out
  pace?: [progress: number, minute: number][];
};
type Person = { slug: string; name: string; role: string; text: string; portrait: Media; media: Media[] };
type Turn = { from: number; to: number; into: 'day' | 'night' };   // minutes
type City = {
  id: 'berlin' | 'karachi'; name: string; path: '' | '/karachi';
  title: string; description: string; hint: string;
  chapters: Chapter[]; people: Person[]; peopleChapter: string;
  turns: Turn[]; windows: WindowBox[]; credits: { heading: string; text: string; link: string };
  timeZone?: string;
};
export const berlin: City;
nextPerson(people: Person[], slug: string): Person
createStory(chapters: Chapter[]): Story
startClock(story: Story, city: City): void
startSound(story: Story, chapters: Chapter[]): void
gains(index: number, progress: number, count: number): number[]
createOverlay(story: Story, city: City): { open(slug: string, card: HTMLElement): void; close(): void }
startPage(city: City, register: (story: Story) => void): void      // start.ts
```

Every scene component takes `chapter: Chapter`. `ChapterShell` also takes `scene: string` (class `stage-<scene>`) and `order: number` (its place in the city). `StoryPage.astro` takes `city` and has a default slot for the chapters. Berlin's `bread` frame sets stay a named export of `src/content/berlin/chapters.ts`.

- [ ] **Step 1:** Write `tests/looks/berlin.spec.ts`: screenshots at positions 0, 1.25, 3.25, 5.5, 9, 12.5, 14.3, 15.9, 17.25 and 18.9, plus `/people/baker` and `/about`, at 1280x800 and 390x844, mouse outside the page, `maxDiffPixelRatio: 0.001`. Keep the pictures in `.baseline/`, which is git-ignored. Add script `looks`; leave it out of `verify`.
- [ ] **Step 2:** On the untouched code run `npm run looks -- --update-snapshots`, then `npm run looks`. Expected: all pass, which shows the comparison is stable.
- [ ] **Step 3:** Write `scripts/measure-scroll.ts [path]`: serves `dist/`, scrolls the whole story in 20 s at `Emulation.setCPUThrottlingRate` 4, desktop 1280x800 and phone 390x844, prints average frames per second, the worst frame, tasks over 50 ms, and the rate of a blank page for comparison. Record Berlin's numbers in the ledger.
- [ ] **Step 4:** Write the failing unit test in `content.test.ts`:

```ts
for (const city of cities) {                                   // [berlin]; Karachi joins in Task 3
  expect(new Set(city.chapters.map((c) => c.id)).size).toBe(city.chapters.length);
  expect(city.chapters.some((c) => c.id === city.peopleChapter)).toBe(true);
  for (const c of city.chapters) for (const m of c.media) expect(existsSync(`public${m.src}`)).toBe(true);
}
expect(berlin.path).toBe('');
expect(berlin.peopleChapter).toBe('0615');
```

  Run `npm test`. Expected: FAIL, no `src/content/berlin`.
- [ ] **Step 5:** Move the content, pass `City` through as listed, and split the placeholder script. Stage order comes from `z-index: count - order`; `.credits` becomes 14, still under the shades at 15. "Back to 06:15" and `/#0615` in `PersonView` come from the city.
- [ ] **Step 6:** Run `npm run verify` and `npm run looks`. Expected: all pass, and `git status` shows no changed file in `public/media`.
- [ ] **Step 7:** Commit `refactor: pass the city into the engine`.

### Task 2: A clock that passes midnight, and light that follows it

**Files:**
- Create: `src/lib/light.ts`
- Modify: `src/lib/clock.ts`, `src/lib/start.ts`, `src/chapters/sunrise/motion.ts`, `src/content/berlin/index.ts`
- Test: `tests/unit/clock.test.ts`, `tests/unit/light.test.ts`

**Interfaces, produces:**

```ts
// clock.ts: same functions; minuteAt and positionAt now follow `pace`
formatMinute(minute: number): string             // wraps: 1500 is '01:00'
// light.ts
dayAt(minute: number, turns: Turn[]): number     // 0 night, 1 day, between only inside a turn
startLight(story: Story, city: City): void       // sets opacity of [data-ink] and [data-shade]
```

- [ ] **Step 1:** Write failing tests. `day` is a small fixture with four chapters, as start minute and screens: 372 and 2.5 (with the pace points of `0612`), 480 and 3, 1500 and 3, 1725 and 1.

```ts
expect(formatMinute(1440)).toBe('00:00');
expect(formatMinute(1725)).toBe('04:45');
expect(minuteAt(1.25, day)).toBeCloseTo(385.5);
for (const p of [0.3, 1.25, 2.2, 2.45, 4.9, 7]) expect(positionAt(minuteAt(p, day), day)).toBeCloseTo(p);

const turns = [{ from: 385, to: 386, into: 'day' }, { from: 1135, to: 1136, into: 'night' }];
expect([300, 385.5, 720, 1135.5, 1300, 1725].map((m) => dayAt(m, turns))).toEqual([0, 0.5, 1, 0.5, 0, 0]);
expect(dayAt(414, berlin.turns)).toBe(0);
expect(dayAt(416, berlin.turns)).toBe(1);
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL on the new tests only.
- [ ] **Step 3:** Implement. Berlin's turn is `{ from: 414.85, to: 415.15, into: 'day' }`, the same scroll range as now. The sunrise scene keeps only its own picture and washes.
- [ ] **Step 4:** Run `npm run verify` and `npm run looks`. Expected: all pass, including "the clock is light at night and dark by day, also after a jump".
- [ ] **Step 5:** Commit `feat: run the clock past midnight and let the light follow it`.

# Step 2: the night half

### Task 3: Karachi can be read from start to end

**Files:**
- Create: `src/content/karachi/{index,chapters,people,windows}.ts`, `src/pages/karachi/index.astro`, `src/pages/karachi/people/[slug].astro`, `src/karachi-page.ts`, `src/chapters/plain/Chapter.astro`, `scripts/placeholders/karachi.ts`
- Modify: `src/layouts/global.css`, `ChapterShell.astro`
- Test: `tests/unit/content.test.ts`, `tests/e2e/karachi.spec.ts`; `helpers.ts` gains `openKarachi(page, hash = '')`

**Interfaces, produces:** `export const karachi: City` with `path: '/karachi'`, `timeZone: 'Asia/Karachi'`, `peopleChapter: '0100'`, and the two turns from Task 2. `plain/Chapter.astro` shows a chapter's first picture and its lines; it stands in for scenes not built yet and is deleted in Task 10.

- [ ] **Step 1:** Write failing tests:

```ts
// unit
expect(karachi.chapters.map((c) => [c.id, c.startMinute, c.screens])).toEqual([/* the chapter table, row by row */]);
expect(karachi.people.map((p) => p.slug)).toEqual(['fisher', 'chai-maker', 'bus-driver', 'grill-cook']);

// browser: position -> clock
const times = { 0: '04:45', 11.75: '06:25', 14.5: '09:30', 17: '13:45', 21.25: '18:55', 25: '00:20', 99: '04:45' };
```

  Further browser tests, each at `/karachi`:
  - the page and its four person pages load with one main heading
  - "keeps 00:20 after a reload, after a rotation, and after opening a person and going Back"
  - "`#again` opens the last chapter, and `#0445` the first": position 28.5 and 0
  - "closing a person returns to `/karachi`", and "closing the baker returns to `/`"
  - "without JavaScript all twelve chapters and four people are readable"
  - "the clock and the words are readable in every chapter": contrast of at least 4.5 for the clock's visible ink and the visible line, measured from pixels as in "the train heading can be read on its picture", in the middle of all twelve chapters
- [ ] **Step 2:** Run them. Expected: FAIL, 404 on `/karachi`.
- [ ] **Step 3:** Add content from the design's draft text. Titles are the chapter names in its table. The page's hint is "Scroll until it is night again."
- [ ] **Step 4:** Draw placeholders. Give each of the four people one shirt color and draw them into the chapters where the design says they are seen at work, so readers can recognize them at 01:00. The sunrise's night picture already has a gold horizon, so the cup of chai can fade into it. Sounds are generated noise, one per chapter. `npm run placeholders` must still skip files that exist.
- [ ] **Step 5:** Set colors with `[data-city='karachi']` and the shell's `data-tone`: teal night, almost white noon, warm bulbs on black. `day` and `noon` give dark words on a light gradient. The footer uses the night colors.
- [ ] **Step 6:** Run `npm run verify` and `npm run looks`. Expected: all pass.
- [ ] **Step 7:** Commit `feat: add a readable Karachi`.

### Task 4: Before, Sunrise and The four

**Files:**
- Modify: `src/chapters/{empty,sunrise,the-early}/`, `src/karachi-page.ts`
- Test: `tests/e2e/karachi-night.spec.ts`

**Interfaces, produces:** `empty/Chapter.astro` takes `chapter`, `windows`, `title?`, `hint?`, `from: 'black' | 'street'` and `lit?: number[]`. With `from: 'street'` the street is visible at position 0 with the title over it. Berlin uses `'black'`. `sunrise(options: { to: 'day' | 'night' })` returns the mount function.

- [ ] **Step 1:** Write failing tests: "the street is visible behind the title at the start" (`[data-street]` opacity 1 at position 0); "the cursor lights windows nearby"; "the day picture is half visible at 11.75"; "a link to 01:00 shows all four people"; "Skip to the people leads to 01:00".
- [ ] **Step 2:** Run them. Expected: FAIL, the plain scene has no `[data-street]`, `[data-day]` or cards.
- [ ] **Step 3:** Implement with the shared scenes.
- [ ] **Step 4:** Run `npm run verify` and `npm run looks`. Expected: all pass.
- [ ] **Step 5:** Commit `feat: open Karachi on its street, sunrise and people`.

### Task 5: The call

**Files:**
- Create: `src/chapters/the-call/{Chapter.astro,motion.ts,style.css}`
- Test: `tests/e2e/karachi-night.spec.ts`

Six transparent pictures, `the-call/ring-1` to `ring-6`, hold the lit roofs at growing distance from the minaret, over `the-call/roofs`. Ring `i` (0 to 5) fades in over progress `0.12 + i * 0.12` to `0.24 + i * 0.12`. A soft circle grows from the minaret with `scale`.

- [ ] **Step 1:** Write failing tests:

```ts
// opacities of [data-ring] at positions 2.5, 3.6 and 4.9
expect(atStart).toEqual([0, 0, 0, 0, 0, 0]);
for (let i = 1; i < 6; i++) expect(midway[i - 1]).toBeGreaterThanOrEqual(midway[i]);   // near before far
expect(midway[0]).toBe(1); expect(midway[5]).toBe(0);
expect(atEnd).toEqual([1, 1, 1, 1, 1, 1]);
```

  Also: scrolling back to 2.5 gives `atStart` again; with reduced motion only the opacities 0 and 1 occur, in three steps (rings 1–2, 3–4, 5–6 at progress 0.2, 0.45, 0.7) and the circle is hidden.
- [ ] **Step 2:** Run. Expected: FAIL, no `[data-ring]`.
- [ ] **Step 3:** Implement `theCall(stage): ChapterMotion`.
- [ ] **Step 4:** Run `npm run verify`. Expected: all pass.
- [ ] **Step 5:** Commit `feat: spread light over the roofs`.

### Task 6: Harbour and Chai

**Files:**
- Create: `src/chapters/chai/{Chapter.astro,motion.ts,style.css}`, `src/lib/hold.ts`
- Modify: `src/lib/story.ts`, `src/chapters/market/`, `src/karachi-page.ts`
- Test: `tests/e2e/karachi-night.spec.ts`, `tests/e2e/hold.spec.ts`

**Interfaces, produces:**

```ts
// story.ts, new
glide(screensPerSecond: number, until: number): void   // moves forward each frame; 0 stops; never passes `until`
// hold.ts
holdToGlide(button: HTMLElement, story: Story, options: { speed: number; until: number }): void
```

The button "Hold to pour" is a real button in the scene. Only touches on it are taken, so swiping elsewhere scrolls. Pointer down, or Space or Enter while it is focused, starts; release, cancel, blur, a hidden tab or a second pointer stops. Speed 0.5 screens per second, until position 9.75.

Pour by progress: stream `scaleY` 0 to 1 over 0.08–0.5 from the top; tea in the lower cup rises over 0.3–0.7; the picture scales 1 to 14 around the cup over 0.75–1; a plain gold layer fades in over 0.85–0.97.

- [ ] **Step 1:** Write failing tests:
  - "harbour pictures drift at different speeds": two `[data-item]` move by different amounts between 5.5 and 7.5
  - "scrolling pours": stream scale 0 at 8, 1 at 9.3, 0 again after going back
  - "holding moves the page and letting go stops it": after 600 ms of holding, position has grown by 0.15 to 0.45; 300 ms after release it has not changed by more than 0.02
  - the same stop test for: releasing outside the button, `blur`, a hidden tab (dispatch `visibilitychange`), a second pointer
  - "holding never goes past the cup": held for 5 s from position 9.4, position is at most 9.76
  - "Space on the button pours, Space elsewhere scrolls as usual"
  - "with reduced motion there is no button, and the finished pour fades in"
- [ ] **Step 2:** Run. Expected: FAIL, no stream and no button.
- [ ] **Step 3:** Implement. `glide` goes through the existing ticker and `moveTo`, and stops when the story is paused or the reader scrolls.
- [ ] **Step 4:** Run `npm run verify`. Expected: all pass.
- [ ] **Step 5:** Look at positions 8.2, 9.2, 10, 10.4 and 10.6 on both screen sizes. Check that the gold cup leads into the sunrise without a dark flash. Run `node scripts/measure-scroll.ts /karachi` and compare with Berlin.
- [ ] **Step 6:** Commit `feat: pour the chai`.

**Stop here.** Show the user the night half in the browser and wait for their reaction before Task 7. Later chapters are plain pictures with text at this point; say so.

# Step 3: the day half

### Task 7: The bride

**Files:**
- Create: `src/chapters/the-bride/{Chapter.astro,motion.ts,style.css}`
- Test: `tests/e2e/karachi-day.spec.ts`

The chapter opens with the painted side of the bus filling the screen. It slides left over progress 0–0.15 and shows the street through the bus window; it slides back in from the right over 0.87–1. Between 0.12 and 0.9 three street layers move left by 60, 140 and 300 vw. The window frame does not move.

- [ ] **Step 1:** Write failing tests: "the bus covers the screen at the start and at the end" (its box covers 0 to 1280 at 13.02 and 15.95, and is off screen at 14.5); "the street passes sideways, near faster than far" (x of three `[data-pass]` between 14 and 15, `|near| > |middle| > |far| > 0`); "the window frame stays still"; "scrolling back drives back"; "no empty edge": at 13.5, 14.5 and 15.5 every layer covers the full width, at 390, 1280 and 1920; reduced motion: "three still views, no movement".
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement `theBride(stage): ChapterMotion`.
- [ ] **Step 4:** Run `npm run verify`. Expected: all pass.
- [ ] **Step 5:** Commit `feat: ride through Karachi in the bride`.

### Task 8: White heat and Tape ball

**Files:**
- Create: `src/lib/sun.ts`, `src/chapters/white-heat/*`, `src/chapters/tape-ball/*`
- Modify: `ChapterShell.astro` (a named slot `lines` that replaces the normal lines)
- Test: `tests/unit/sun.test.ts`, `tests/e2e/karachi-day.spec.ts`

**Interfaces, produces:**

```ts
shadowAt(minute: number): { length: number; lean: number }
```

`length` is shadow length over object height, from the sun's height on 1 April at latitude 24.86 (declination 4.4°, highest sun at minute 756), at most 3. `lean` is in degrees, negative before 756 and positive after, at most 60 either way.

- [ ] **Step 1:** Write failing unit tests:

```ts
const lengths = [660, 720, 756, 840, 960].map((m) => shadowAt(m).length);
expect(Math.min(...lengths)).toBe(lengths[2]);
expect(shadowAt(756).lean).toBeCloseTo(0);
expect(shadowAt(700).lean).toBeCloseTo(-shadowAt(812).lean);
expect(shadowAt(1090).length).toBeLessThanOrEqual(3);
```

- [ ] **Step 2:** Write failing browser tests: "shadows are shortest a third of the way in, then lean the other way" at 16.1, 16.58 and 17.8; "the sentence stays readable while the ball passes": at twenty positions from 18.1 to 19.9 the words' boxes do not overlap, stay inside the screen at 320, 390 and 1280, and keep their order; "a screen reader gets one sentence": the accessible text is exactly "One roll of tape makes any street a stadium."; reduced motion for both.
- [ ] **Step 3:** Run. Expected: FAIL.
- [ ] **Step 4:** Implement. Shadows are separate dark shapes with `scaleY` and `skewX` from the foot of each object, driven by the clock's minute. In Tape ball a ball crosses the sentence; each word jumps up to 6 svh and turns up to 8 degrees as it passes, then settles.
- [ ] **Step 5:** Run `npm run verify`. Expected: all pass.
- [ ] **Step 6:** Commit `feat: add the midday heat and tape ball`.

### Task 9: Sea View

**Files:**
- Modify: `src/karachi-page.ts`, `src/pages/karachi/index.astro`, `src/chapters/sunrise/`
- Test: `tests/e2e/karachi-day.spec.ts`

- [ ] **Step 1:** Write failing tests: "night arrives over the day": night picture opacity below 0.02 at 20.02, 0.4 to 0.6 at 21.25, above 0.98 at 22.48; "the clock is readable through sunset": the check from "the clock stays readable while night turns into day", from 20.8 to 21.7; "the light is right after a jump": from 1 to 17 to 24 to 17, `[data-ink="dark"]` is 0, 1, 0, 1 within one frame; "the words turn from dark to light".
- [ ] **Step 2:** Run. Expected: FAIL, the plain scene does not change.
- [ ] **Step 3:** Implement with `sunrise({ to: 'night' })`.
- [ ] **Step 4:** Run `npm run verify` and `npm run looks`. Expected: all pass.
- [ ] **Step 5:** Commit `feat: let the sun set at Sea View`.

# Step 4: the evening

### Task 10: Burns Road

**Files:**
- Create: `src/chapters/burns-road/{Chapter.astro,motion.ts,style.css}`
- Delete: `src/chapters/plain/`
- Test: `tests/e2e/karachi-evening.spec.ts`

Nine pictures in three columns. Progress 0–0.35: columns arrive, the outer two from below and the middle one from above, 0.05 apart. 0.35–0.6: they spread. 0.6–0.9: the middle picture grows to cover the screen while the others leave outward. The middle picture is 1600x1200, the others 800x600.

- [ ] **Step 1:** Write failing tests: "nine dishes stand in a grid" at 23.6: nine boxes inside the screen, none overlapping; "the middle dish opens": at 25.2 its box covers the whole screen, at 390x844, 844x390 and 1280x800; "going back closes it"; "the line is readable over the open dish"; reduced motion: the grid fades in, then the one picture, no movement.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement `burnsRoad(stage): ChapterMotion`. Measure again after a resize.
- [ ] **Step 4:** Run `npm run verify`. Expected: all pass.
- [ ] **Step 5:** Commit `feat: open one dish out of Burns Road`.

### Task 11: Again, Start now, and the links between cities

**Files:**
- Create: `src/lib/now.ts`, `src/content/cities.ts`
- Modify: `src/chapters/empty/`, `Clock.astro`, `StoryPage.astro`, `src/pages/about.astro`, `src/karachi-page.ts`
- Test: `tests/unit/now.test.ts`, `tests/e2e/karachi-evening.spec.ts`, `tests/e2e/cities.spec.ts`

**Interfaces, produces:**

```ts
minuteNow(date: Date, timeZone: string, first: number): number   // from `first` up to, not including, first + 1440
startNow(story: Story, city: City): void                          // fills and shows [data-now]
export const cities: City[];                                      // finished cities, in menu order
```

- [ ] **Step 1:** Write failing unit tests:

```ts
const at = (iso: string) => minuteNow(new Date(iso), 'Asia/Karachi', 285);
expect(at('2027-04-01T09:20:00Z')).toBe(860);       // 14:20
expect(at('2027-03-31T23:45:00Z')).toBe(285);       // 04:45
expect(at('2027-03-31T23:44:00Z')).toBe(1724);      // 04:44, the end of the day
expect(at('2027-03-31T19:00:00Z')).toBe(1440);      // midnight
```

- [ ] **Step 2:** Write failing browser tests. Fix the time with Playwright's `page.clock` and set the browser's zone to `America/New_York`:
  - "the opening tells Karachi's time": "It is 14:20 in Karachi. Start here."; a click leads to a clock of 14:20; a minute later the line says 14:21
  - "without JavaScript the line is not shown"; "Berlin has no such line"
  - "the last picture is the first one": the street layers have the same offsets at 28.5 and 0, and exactly four windows are lit
  - "Begin again returns to the start": position 0, clock 04:45, `[data-street]` opacity stays 1 in every frame of the jump, and the title fades in
  - "the footer is reachable after the last chapter"
  - "each city's menu and footer link to the other", "Berlin's menu still lists seven chapters", and the link opens the other city at its first minute
- [ ] **Step 3:** Run. Expected: FAIL.
- [ ] **Step 4:** Implement. `Again` holds the street at the opening's position 0. City links are a separate list labelled "Other cities", outside the chapter list; Berlin's footer gains one plain link. The test "opens by click, lists every chapter and jumps" counts links in the whole dialog, so point it at the chapter list and keep the count of seven. This is the one allowed change to a Berlin test. `/about` names both cities.
- [ ] **Step 5:** Run `npm run verify` and `npm run looks`. Expected: all pass except the picture of `/about` and position 18.9, which show the new text and link. Look at both, then renew only those pictures.
- [ ] **Step 6:** Commit `feat: close the loop and link the cities`.

### Task 12: Limits, worst cases and handover

**Files:**
- Modify: `scripts/check-budgets.ts`, `tests/e2e/{budget,worst-case,returning}.spec.ts`, `README.md`, `~/Developer/studio/TRACKER.md`

- [ ] **Step 1:** Extend `check-budgets.ts`: fail when the pictures in `public/media/karachi/` are over 6 MB together. Run it with the limit set to 0.1 MB to see it fail, then put 6 back. Extend `budget.spec.ts` with `/karachi` and the same two limits.
- [ ] **Step 2:** Run the existing worst-case and returning tests for both cities: 320 px width, long names, text at 200%, a phone held sideways, a script that arrives late, keyboard focus after a menu jump. Twelve menu entries must be reachable at 1280x500 and at 200% text.
- [ ] **Step 3:** Run the `break-ui` skill on the Karachi scenes and fix what is broken, each with a failing test first.
- [ ] **Step 4:** Run `node scripts/measure-scroll.ts` for `/` and `/karachi`, alternating, twice each. Expected: about 60 frames per second and no task over 50 ms for both. For anything slower use the `animation-performance` skill.
- [ ] **Step 5:** Look at every chapter, its start and its handover on 1280x800, 390x844 and 844x390, and with reduced motion.
- [ ] **Step 6:** Update `README.md`: Karachi's media files and sizes, how to add a city, what is not checked yet. Real footage needs smaller phone files to stay under 6 MB; say so. Update the tracker.
- [ ] **Step 7:** Run `npm run verify` and `npm run looks`. Expected: all pass. Commit `chore: check Karachi's limits and document it`.

## After the last task

One fresh reviewer checks the whole branch against the design, this plan and the Review Focus list. Fix what matters with a failing test first. Then ask the user about merging.

Not covered by tests, for the user to try: a real phone, Safari and Firefox.
