# Istanbul, Shore to Shore Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add `/istanbul`, a story of one night in ten chapters with four person pages, and give it the third band on the front page. All media are drawn stand-ins.

**Architecture:** Istanbul is one more `City` object on the engine that runs Berlin and Karachi. The engine learns one new thing: a story may begin by day. Six new scenes live in `src/chapters/`; the opening, the people and the turn of the light are reused. The city stays out of `cities` until the last task, so the front page never leads to half a story.

**Tech Stack:** Unchanged: Astro 7.5.3, GSAP 3.15.1, Lenis 1.3.32, TypeScript 6.0.3, plain CSS, sharp, Vitest, Playwright 1.66.1 with installed Chrome. No new packages.

**Spec:** `docs/design-istanbul.md`, which builds on `docs/design.md`, `docs/design-karachi.md` and `docs/design-arrivals.md`

## Global Constraints

- Work on branch `build/istanbul`, cut from `design/istanbul`. Merge only when the user says so. Nothing is pushed.
- Berlin and Karachi do not change. Expected values in their tests stay, and `npm run looks` shows no difference for them.
- Animate only `transform` and `opacity`. No canvas, WebGL, scroll snapping or new libraries.
- Reduced motion: no travel, no zoom; the still versions named in the design.
- Hover and cursor effects only for a fine pointer. Everything a cursor reveals is also reached by scrolling.
- First view: at most 1.5 MB on desktop, 800 KB on a phone. All Istanbul pictures together: at most 6 MB.
- Words over pictures reach a contrast of 4.5 at every position, measured with `contrastOf`.
- Without JavaScript every chapter's text, picture and links are readable.
- All visible text and media paths live in `src/content/`. Texts are the drafts from the design, word for word.
- Tests first. Slow suites: run the file of the task while working, `npm run verify` and then `npm run looks` once at the end of each task, never both at once.

## Review Focus

1. **A finger that wipes the glass must still scroll the page.** (Task 7)
2. **Return after midnight:** reload, Back and rotation at 02:00 lead to 02:00, not to 17:50. (Task 2)
3. **The first paint of a story that begins by day:** dark clock on light sky at once, also before the script has loaded. (Task 1)
4. **A jump from day to night and back** through the clock menu: ink, shades and washes are right at once. (Tasks 1 and 8)
5. **A very wide or very narrow screen in The strait and The lines:** the ship covers everything in the middle, and no edge of a picture shows. (Tasks 4 and 6)

## Chapter table

Used by every task. "From" is the position where the chapter starts, in screen heights. Minutes keep counting past midnight.

| Id | Slug | Start minute | From | Screens | Scene folder | Tone |
|---|---|---|---|---|---|---|
| `1750` | last-light | 1070 | 0 | 2.5 | `empty` (shared) | day |
| `1820` | the-crossing | 1100 | 2.5 | 4 | `the-crossing` | turning |
| `1945` | the-lines | 1185 | 6.5 | 3.5 | `the-lines` | night |
| `2115` | the-table | 1275 | 10 | 3 | `the-table` | night |
| `2330` | last-boat | 1410 | 13 | 2 | `last-boat` | night |
| `0200` | the-strait | 1560 | 15 | 3 | `the-strait` | night |
| `0340` | soup | 1660 | 18 | 3 | `soup` | bulbs |
| `0520` | rings | 1760 | 21 | 2.5 | `rings` | bulbs |
| `0700` | first-boat | 1860 | 23.5 | 4 | `the-early` (shared) on two pictures | turning |
| `0740` | the-same-street | 1900 | 27.5 | 2 | `empty` (shared) | day |

Pace, as `[progress, minute]`. All other chapters run evenly.

- `1820`: `[0, 1100] [0.5, 1105.5] [0.85, 1120] [1, 1185]`
- `0700`: `[0, 1860] [0.6, 1876.5] [1, 1900]`

Turns: `{ from: 1105, to: 1106, into: 'night' }`, `{ from: 1876, to: 1877, into: 'day' }`.

People, in this order: `deckhand`, `angler`, `soup-cook`, `simit-seller`. People's chapter: `0700`.

---

### Task 1: A story may begin by day

**Files:**
- Modify: `src/lib/light.ts`, `src/front-page.ts`, `src/layouts/Base.astro`, `src/components/StoryPage.astro`, `src/components/Clock.astro`, `src/chapters/empty/style.css`
- Test: `tests/unit/light.test.ts`

**Interfaces:**
- Produces: `beginsBy(turns: Turn[]): 'day' | 'night'`, the opposite of the first turn, `'night'` without turns. `dayAt` starts from it.
- Produces: `<html data-begins="day">` on stories that begin by day. CSS uses it for the first state of shades and clock ink.

- [ ] **Step 1: Write the failing tests**

```ts
const evening: Turn[] = [{ from: 1105, to: 1106, into: 'night' }, { from: 1876, to: 1877, into: 'day' }];

test('a story whose first turn is into night begins by day', () => {
  expect(beginsBy(evening)).toBe('day');
  expect([1070, 1105.5, 1300, 1876.5, 1900].map((minute) => dayAt(minute, evening))).toEqual([1, 0.5, 0, 0.5, 1]);
});
test('Berlin and Karachi begin at night', () => {
  expect([berlin, karachi].map((city) => beginsBy(city.turns))).toEqual(['night', 'night']);
});
```

- [ ] **Step 2: Run them.** `npx vitest run light`. Expected: FAIL, `beginsBy` is not exported.
- [ ] **Step 3: Implement** `beginsBy` and use it as the first value in `dayAt`. Set `data-begins` in `Base.astro` from a prop that `StoryPage` passes. In `StoryPage` and `Clock`, `[data-begins='day']` gives the dark ink and the day shade opacity 1 and the light ones 0 until `startLight` takes over.
- [ ] **Step 4: Front page.** In `open()`, the day picture goes to opacity 1 when `beginsBy(city.turns)` is `'day'`, otherwise to 0. In `fade()`, the copy keeps the day picture at opacity 1 in that case instead of removing it. Behavior for the two existing cities is unchanged; Task 9 tests the new case.
- [ ] **Step 5: Opening by day.** In `empty/style.css`, a stage with `data-tone='day'` gives the title `var(--dark)` on the same gradient made of `--shade-day`.
- [ ] **Step 6: Run** `npm run verify`, then `npm run looks`. Expected: all pass, no picture differs.
- [ ] **Step 7: Commit** `feat: let a story begin by day`

### Task 2: The city, its opening and its plain page

**Files:**
- Create: `src/content/istanbul/{index,chapters,people,windows}.ts`, `src/istanbul-page.ts`, `src/pages/istanbul/index.astro`, `src/pages/istanbul/people/[slug].astro`, `scripts/placeholders/istanbul.ts`, `tests/e2e/istanbul.spec.ts`
- Modify: `src/content/types.ts`, `src/content/front.ts`, `src/layouts/Base.astro`, `src/layouts/global.css`, `scripts/placeholders.ts`, `scripts/check-budgets.ts`, `tests/unit/content.test.ts`, `tests/e2e/helpers.ts`

**Interfaces:**
- Consumes: Task 1.
- Produces: `istanbul: City` with `id: 'istanbul'`, `path: '/istanbul'`, `timeZone: 'Europe/Istanbul'`, `place: { latitude: 41.02, longitude: 28.97 }`, title "Istanbul, shore to shore", hint "Scroll to the other side."
- Produces: `openIstanbul(page: Page, hash = '')` in the helpers; pictures in `public/media/istanbul/<slug>/` and `public/media/front/istanbul-{day,night}.webp`.
- Until a scene has its own task, its chapter is a plain `ChapterShell` with its first picture, so the page always works.

- [ ] **Step 1: Write the failing unit tests:** ids, start minutes and screens equal the chapter table; people equal the list above; ids are unique; every media file exists; Istanbul is as long as Berlin (29.5); every letter of the texts is in Barlow Condensed's `latin` or `latin-ext` files, checked against their `unicode-range`.
- [ ] **Step 2: Write the failing browser tests** in `istanbul.spec.ts`:
  - the clock shows 17:50 at the top and 07:40 at position 27.5
  - at the first paint, with the page's script blocked, the dark ink has opacity 1 and the light ink 0
  - at position 16.5 (02:00 chapter), reload, Back from `/about`, and rotation from 390x844 to 844x390 each keep the chapter `0200` and the minute
  - the opening title has a contrast of at least 4.5 at 1280x800, 390x844 and 844x390
  - without JavaScript all ten texts and four links to people are visible
  - every person page opens and leads back to `/istanbul`
- [ ] **Step 3: Run them.** `npx vitest run content; npx playwright test istanbul`. Expected: FAIL, the city does not exist.
- [ ] **Step 4: Implement.** Colors under `[data-city='istanbul']`: `--night #071318`, `--blue #14333c`, `--lamp #f2a65a`, `--morning #dfe6e8`, `--light #f1f3ee`, `--dark #14252b`, `--shade 3 12 16`, `--shade-day 226 232 233`, and the remaining variables of Karachi's block in the same family. Theme color `#071318`. The page has `noindex` until Task 9.
- [ ] **Step 5: Draw** the street in four layers (sky, water and far shore, houses, steps with a lamp), once at dusk (`last-light/`) and once in the morning (`same-street/`), with the same outlines. Draw `front/istanbul-day` with `asOpened` from the dusk layers, and `front/istanbul-night` from the same outlines at night. The opening gets `until={front.streets.istanbul.day}`. Its windows light at the cursor, or one by one without a cursor, as in the other cities.
- [ ] **Step 6: Budget.** Add `{ name: 'Istanbul', folders: ['istanbul'], megabytes: 6 }` to `check-budgets.ts` and `/istanbul` to `budget.spec.ts`.
- [ ] **Step 7: Run** both commands again, then all checks. Expected: PASS.
- [ ] **Step 8: Commit** `feat: add Istanbul with its street, people and plain page`

### Task 3: The crossing

**Files:** Create `src/chapters/the-crossing/{Chapter.astro,motion.ts,style.css}`, `tests/e2e/istanbul-evening.spec.ts`. Modify `src/istanbul-page.ts`, `src/pages/istanbul/index.astro`, `scripts/placeholders/istanbul.ts`.

**Interfaces:** Produces `theCrossing(stage: HTMLElement): ChapterMotion`. Layers: `[data-behind]` Europe, `[data-ahead]` Asia by day, `[data-ahead-lit]` the same with lights, `[data-after]` night over the whole sky and water, `[data-rail]` the railing with its rope, `[data-gull]` three gulls. Washes and `stage.dataset.light` work as in `sunrise`.

- [ ] **Step 1: Write the failing tests**
  - Europe's drawn width at progress 0.9 is at most 0.45 of its width at 0.05; Asia's grows by at least 2.2 between 0.1 and 0.95
  - at progress 0.5 both shores together cover less than a quarter of the screen's width
  - the railing's box does not move by more than 1.5 svh over the chapter
  - the words reach a contrast of 4.5 at progress 0.1, 0.45, 0.5, 0.55 and 0.95
  - with a mouse, one gull is within 160 px of the cursor one second after it moved; with touch no listener moves it
  - reduced motion: no layer changes its transform; at 0.05, 0.5 and 0.95 exactly one of three views has opacity 1
- [ ] **Step 2: Run** `npx playwright test istanbul-evening`. Expected: FAIL.
- [ ] **Step 3: Implement.** Shores scale around the horizon at 46 % of the height. Night fades in between 0.4 and 0.6, together with the turn of the clock's ink at 0.5. The lights of Asia come on from 0.6 to 0.9. Gulls use `gsap.quickTo`.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: cross the water from Europe to Asia`

### Task 4: The lines

**Files:** Create `src/chapters/the-lines/{Chapter.astro,motion.ts,style.css}`. Modify the page, script, drawings and `istanbul-evening.spec.ts` as in Task 3.

**Interfaces:** Produces `theLines(stage: HTMLElement): ChapterMotion`. One tall column `[data-depths]` of three screens (railing, lower deck, under water) moves up; nine `[data-cord]` stay in place over it; `[data-fish]` turns once.

- [ ] **Step 1: Write the failing tests**
  - at progress 0.05, 0.5 and 0.95 the middle of the screen shows the first, second and third part of the column, at 1280x800, 390x844 and 3440x1000, and the column covers the screen's edges at every step of 0.1
  - every line reaches from the top to the bottom of the screen at all three
  - a line that a mouse crosses has a running animation, which ends within 1.2 s; crossing it again while it trembles does not stack a second one
  - with touch, lines tremble in turn while scrolling and rest when the scrolling stops
  - the words reach a contrast of 4.5 at all three depths
  - reduced motion: three still views, no animation on any line
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** The column moves with holds: parts rest from 0 to 0.2, 0.4 to 0.6 and 0.8 to 1. A line trembles by `skewX` of at most 1.2 degrees from its top end, using the Web Animations API. The surface passes the screen at about 0.7.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: follow a fishing line below Galata Bridge`
- [ ] **Step 6: Stop.** Run all checks and `node scripts/measure-scroll.ts /istanbul`, build, and show the user the first three chapters. Continue only when they say so.

### Task 5: The table and Last boat

**Files:** Create `src/chapters/the-table/…`, `src/chapters/last-boat/…`, `tests/e2e/istanbul-night.spec.ts`. Modify the page, script and drawings.

**Interfaces:** Produces `theTable(stage: HTMLElement): ChapterMotion` with eleven `[data-plate]`, and `lastBoat(stage: HTMLElement): ChapterMotion` with `[data-west]` and `[data-east]`, the two halves of the chapter's sentence.

- [ ] **Step 1: Write the failing tests**
  - Table: no plate on the table at progress 0.05, all eleven at 0.85; resting plates overlap each other by less than 5 % of their area at 1280x800, 390x844 and 844x390; no plate covers the words
  - Table, reduced motion: plates fade in at their places
  - Last boat: the halves stand side by side as one readable sentence until progress 0.35; at 0.9 the gap between them is at least 40 % of the screen's width, or of its height on an upright phone; both stay fully on screen; screen readers get one sentence
  - Last boat, reduced motion: the sentence does not move
- [ ] **Step 2: Run** `npx playwright test istanbul-night`. Expected: FAIL.
- [ ] **Step 3: Implement.** Plates come from alternating sides, each during 0.12 of the chapter, with `power3.out`. The halves drift with no easing, like boats.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: fill the table and send off the last boat`

### Task 6: The strait

**Files:** Create `src/chapters/the-strait/…`. Modify the page, script, drawings and `istanbul-night.spec.ts`.

**Interfaces:** Produces `theStrait(stage: HTMLElement): ChapterMotion`. `[data-houses]` stands still; `[data-ship]` crosses it, built from one hull and separate lights.

- [ ] **Step 1: Write the failing tests**
  - at progress 0.02 and 0.98 the ship is off the screen, at 0.5 its hull covers the whole screen, at 1280x800, 390x844 and 3440x1000
  - at 0.5 the mean brightness of the screen is below a third of that at 0.02, and at least four lights are visible
  - the words reach a contrast of 4.5 at 0.1, 0.5 and 0.9
  - the ship moves evenly: equal scroll steps give equal distances within 1 %
  - reduced motion: before, during and after fade into each other
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** The hull is a plain dark box at least 1.6 screens wide and 1.2 high between a drawn bow and stern, so no large picture is needed.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: let a ship pass between the houses`

### Task 7: Soup

**Files:** Create `src/chapters/soup/{Chapter.astro,fog.ts,motion.ts,style.css}`, `tests/unit/fog.test.ts`. Modify the page, script, drawings and `istanbul-night.spec.ts`.

**Interfaces:**
- Produces `cellsNear(x: number, y: number, columns: number, rows: number, reach: number): number[]` in `fog.ts`: the cells whose middle lies within `reach` of a point; `x`, `y` in shares of the window, `reach` in cells.
- Produces `soup(stage: HTMLElement): ChapterMotion`. The fog is a grid of 12 x 7 soft patches (7 x 12 upright), each twice as large as its cell, and only their opacity changes.

- [ ] **Step 1: Write the failing unit tests:** a point in the middle returns the cells around it; a corner returns only existing cells; a reach of 0 returns none.
- [ ] **Step 2: Write the failing browser tests**
  - a mouse stroke across the middle leaves the patches below it under 0.2 opacity while a corner stays above 0.8; five seconds later the stroke is above 0.6 again
  - a finger drawn upward across the glass clears it **and** scrolls the page by the usual distance
  - without any pointer the fog clears from the middle by scrolling, and is below 0.1 everywhere at 0.8
  - scrolling back brings the fog back
  - words reach a contrast of 4.5 with fog and without
  - reduced motion: the whole fog fades once and pointers do nothing
- [ ] **Step 3: Run** `npx vitest run fog; npx playwright test istanbul-night`. Expected: FAIL.
- [ ] **Step 4: Implement.** Use `pointermove` for a mouse and passive `touchmove` for fingers, because a scrolling page cancels pointer events. Shown opacity is the smaller of what scrolling and wiping leave. The listeners work only while the chapter is visible.
- [ ] **Step 5: Run.** Expected: PASS.
- [ ] **Step 6: Commit** `feat: wipe the glass of the soup kitchen`

### Task 8: Rings, First boat and the same street

**Files:** Create `src/chapters/rings/…`, `tests/e2e/istanbul-morning.spec.ts`. Modify `src/chapters/the-early/Chapter.astro`, `src/lib/story.ts`, the page, script and drawings.

**Interfaces:**
- Produces `rings(stage: HTMLElement): ChapterMotion` with sixteen `[data-ring]`.
- Produces `together(...mounts: ((stage: HTMLElement) => ChapterMotion)[]): (stage: HTMLElement) => ChapterMotion` in `story.ts`: runs several motions on one stage.
- `TheEarly` gets a slot `ground` behind its cards. First boat fills it with two pictures and the washes of `sunrise`, and registers `together(sunrise({ to: 'day' }), theEarly(story, istanbul))`.

- [ ] **Step 1: Write the failing tests**
  - Rings: none on the tray at 0.05, sixteen at 0.9, each resting higher than the one before, all on screen at 1280x800, 390x844 and 844x390; reduced motion: the finished tower fades in
  - First boat: 07:16 is shown when the light turns; card names, roles and the chapter's words reach a contrast of 4.5 at 0.1, 0.55, 0.6, 0.65 and 0.95; a card opens its person, Escape closes it, focus returns to the card; "Skip to the people" lands on `0700` with the first card focused
  - Clock menu: right after a jump to `0200` the light ink has opacity 1; right after jumps to `0740` and `1750` the dark ink has
  - The same street: same outlines as the opening (street layer's box within 1 px at the same progress), dark ink, credits below
- [ ] **Step 2: Run** `npx playwright test istanbul-morning people`. Expected: the new file fails, `people` passes.
- [ ] **Step 3: Implement.** `together` calls every `enter`, `leave`, `update` and `destroy` in order.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: bring all four people onto the first boat`

### Task 9: The third band

**Files:** Modify `src/content/cities.ts`, `src/content/front.ts`, `src/pages/about.astro`, `src/pages/istanbul/index.astro`, `tests/e2e/{front,cities,pages,kept-pages}.spec.ts`, `tests/looks/`.

**Interfaces:** Consumes everything above.

- [ ] **Step 1: Write the failing tests**
  - the front page shows Berlin, Istanbul and Karachi, from west to east, each with its own time
  - Istanbul opened in the middle of the night ends in its day picture, with the clock at 17:50, and its street does not jump when the story takes over (the existing comparison, run for all three)
  - the same with reduced motion
  - the slow first visit test also runs for Istanbul, with its own measuring spot
  - names, times and heading do not overlap with three bands at 1280x800, 390x844, 320x568 and 844x390, also with text twice as large
  - every city's story and people are reachable from `/`, and "All cities" leads back
- [ ] **Step 2: Run** `npx playwright test front cities pages kept-pages`. Expected: FAIL.
- [ ] **Step 3: Implement.** Add `istanbul` to `cities`, change the title to "Three cities, right now", remove `noindex`, and give About its paragraph and link: "Istanbul, shore to shore follows one night, from 17:50 to 07:40, and four people who meet on the first boat."
- [ ] **Step 4: Looks.** Add twelve Istanbul positions: 0, 1.5, 3, 4.5, 6, 8.2, 12.5, 14.5, 16.5, 19.5, 25.9, 28.5. Renew only the front page and `/about` among the old pictures, after looking at each.
- [ ] **Step 5: Run** `npm run verify`, `npm run looks`, `node scripts/measure-scroll.ts /istanbul`. Expected: all pass, about 60 frames per second, no task over 50 ms.
- [ ] **Step 6: Notes.** Update `README.md` (addresses, media table, Next, Decisions), the design's status, `TRACKER.md` and its log.
- [ ] **Step 7: Commit** `feat: give Istanbul its band on the front page`

### Task 10: Independent review

- [ ] One fresh reviewer checks the whole branch with the Review Focus above. Important findings are fixed, each with a test that failed first. Then ask the user about merging.

## Left to the builder

Curves, exact colors within the palette, layer counts and the drawings themselves.

## Open facts

The ferry times, the length of the crossing and the ship at 02:00 are unconfirmed (see Facts in the design). None of them blocks building: they are minutes in the chapter table and one drawing.
