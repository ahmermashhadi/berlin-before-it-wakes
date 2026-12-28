# Paris, Mexico City and a Front Page for Seven: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add `/paris` and `/mexico-city`, each with ten chapters and four person pages, and make room for seven cities on the front page. All media are drawn stand-ins.

**Architecture:** Both cities are `City` objects on the existing engine. The engine learns three small things: an opening street that turns to day, a level beside the clock, and rings that show a sound. The cities stay out of `cities` until the last building task, so the front page never leads to half a story.

**Tech Stack:** Unchanged: Astro 7.5.3, GSAP 3.15.1, Lenis 1.3.32, TypeScript, plain CSS, sharp, Vitest, Playwright with installed Chrome. No new packages.

**Specs:** `docs/design-paris.md`, `docs/design-mexico-city.md` and "Seven cities" in `docs/design-arrivals.md`. They build on the earlier designs.

## Global Constraints

- Work on branch `build/paris-mexico-city`, cut from `design/paris-mexico-city`. Merge and push only when the user says so: a push to `main` puts the site online.
- The five finished cities do not change. Expected values in their tests stay, and `npm run looks` shows no difference for them.
- Animate only `transform` and `opacity`. No canvas, WebGL, scroll snapping or new libraries.
- Reduced motion: no travel, no zoom, no turning; the still versions named in the designs.
- Cursor effects only for a fine pointer. Everything a hand can do also happens by scrolling, so it needs no buttons of its own. A finger on an effect still scrolls the page.
- First view: at most 1.5 MB on desktop, 800 KB on a phone, also for `/`. Pictures: at most 6 MB for each city.
- Words over pictures, the clock and the level reach a contrast of 4.5 at every position, at 1280x800, 390x844 and 844x390.
- Without JavaScript every chapter's text, picture and links are readable.
- All visible text and media paths live in `src/content/`. Use the texts below word for word.
- Nothing flashes. No glow or light goes from dark to bright in less than one second.
- Tests first. While working, run the files of the task. At the end of each task run `npm run verify`, then `npm run looks`, never both at once. Between Tasks 2 and 6, and 7 and 11, the only failures allowed are shared city tests that wait for a scene of a later task. They are named in the ledger, and none is left after Tasks 6 and 11.

## Review Focus

1. **A phone on which the front page is scrolled:** a city opened from there grows from where its band is, without a jump, and Escape or Back leaves the page scrolled as it was. (Task 1)
2. **A finger on shutters, keys, tortillas or the crank** still scrolls the page. (Tasks 4, 9, 10)
3. **A jump from day to night and back** through the clock menu: ink, shades, washes and the level are right at once. (Tasks 2, 6, 11)
4. **Very wide and very narrow screens** in Shutters, Below, The whole house and The last call: no edge of a picture shows at 3440x1000 or 320x568. (Tasks 4, 6, 11)
5. **Sound off, the normal case:** every seller in Mexico City can still be told apart by their rings and words. (Tasks 7 to 11)

## Chapter tables

Used by every task. "From" is where the chapter starts, in screen heights. Minutes keep counting past midnight.

### Paris, `/paris`, "Paris, top to bottom"

Hint: "Scroll down. The house goes with you." Turns: `{ from: 346.9, to: 347.1, into: 'day' }`, `{ from: 1317.9, to: 1318.1, into: 'night' }`. People's chapter: `2140`. `timeZone: 'Europe/Paris'`, `place: { latitude: 48.86, longitude: 2.35 }`.

| Id | Slug | Title | Start | From | Screens | Tone | Level |
|---|---|---|---|---|---|---|---|
| `0510` | roofs | Roofs | 310 | 0 | 2.5 | turning | Roof |
| `0730` | zinc | Zinc | 450 | 2.5 | 3 | day | Roof |
| `1000` | sixth-floor | Sixth floor | 600 | 5.5 | 2.5 | day | Sixth floor |
| `1230` | shutters | Shutters | 750 | 8 | 3.5 | noon | Fifth to third floor |
| `1500` | second-floor | Second floor | 900 | 11.5 | 3 | day | Second floor |
| `1730` | stairs | The stairs | 1050 | 14.5 | 3 | day | Stairs |
| `1930` | terrace | The terrace | 1170 | 17.5 | 2.5 | day | Ground floor |
| `2140` | longest-evening | The longest evening | 1300 | 20 | 4 | turning | Ground floor |
| `0030` | below | Below | 1470 | 24 | 3 | night | Below |
| `0130` | whole-house | The whole house | 1530 | 27 | 2.5 | night | The whole house |

Pace: `0510`: `[0, 310] [0.72, 347] [1, 450]`. `2140`: `[0, 1300] [0.5, 1318] [1, 1470]`. All others run evenly.

| Id | Lines |
|---|---|
| `0510` | "Up here it is already tomorrow." |
| `0730` | "One sheet, then the next.", "By noon it will be too hot to touch." |
| `1000` | "One window, straight up.", "The sun comes in without climbing the stairs." |
| `1230` | "Every window keeps one minute.", "None of them knows about the others." |
| `1500` | "The ceiling is high enough for wrong notes." |
| `1730` | "A hundred and eight steps.", "Everyone here counts them, going up." |
| `1930` | "All the chairs face the same way.", "The street is on every evening." |
| `2140` | "Nobody wants to be the one who goes in." |
| `0030` | "Under the music there is a cellar.", "Under the cellar there is a train." |
| `0130` | "Tomorrow is a little shorter." |

| Person | Name | Role | Text |
|---|---|---|---|
| `roofer` | The roofer | Has the best view, looks at his hands | "People ask about the view. I look at the seam. If I do it well, nobody will think of this roof for fifty years, and that is the nicest thing you can say about it." |
| `piano-teacher` | The piano teacher | Hears the whole house | "I leave the window open in summer. Somebody on the fourth floor has learned the whole piece by now, just from hearing it go wrong." |
| `caretaker` | The caretaker | Knows every step on the stairs | "I know them by their feet. The third floor runs, the fifth floor rests. When somebody stops coming down, I go up." |
| `metro-driver` | The metro driver | Drives the last guests home | "Tonight there is no last train. They get on with drums and shoes in their hands, and sing to my door. I am not allowed to sing back." |

### Mexico City, `/mexico-city`, "Mexico City, by ear"

Hint: "Scroll, and look for the sound." Turns: `{ from: 365.9, to: 366.1, into: 'day' }`, `{ from: 1157.9, to: 1158.1, into: 'night' }`. People's chapter: `2040`. `timeZone: 'America/Mexico_City'`, `place: { latitude: 19.43, longitude: -99.13 }`. In code the city is `mexicoCity`, with the id `mexico-city`.

| Id | Slug | Title | Start | From | Screens | Tone |
|---|---|---|---|---|---|---|
| `0500` | quiet | Quiet | 300 | 0 | 2.5 | night |
| `0540` | roses | A hundred roses | 340 | 2.5 | 3 | turning |
| `0800` | the-bell | The bell | 480 | 5.5 | 2.5 | day |
| `1100` | the-flute | The flute | 660 | 8 | 3 | day |
| `1400` | lunch | Lunch | 840 | 11 | 3 | noon |
| `1640` | first-drop | The first drop | 1000 | 14 | 3.5 | day |
| `1810` | the-organ | The organ | 1090 | 17.5 | 2.5 | day |
| `1910` | the-whistle | The whistle | 1150 | 20 | 3 | turning |
| `2040` | the-corner | The corner | 1240 | 23 | 4 | bulbs |
| `2240` | last-call | The last call | 1360 | 27 | 2.5 | night |

Pace: `0540`: `[0, 340] [0.5, 366] [1, 480]`. `1910`: `[0, 1150] [0.5, 1158] [1, 1240]`. All others run evenly.

| Id | Lines |
|---|---|
| `0500` | "A dog, once.", "Then the street listens." |
| `0540` | "Wheels on wet stone.", "The flowers are up before the sun." |
| `0800` | "A bell, by hand.", "Everyone knows what it means." |
| `1100` | "A flute, up and down.", "Bring him what no longer cuts." |
| `1400` | "Hands, clapping dough.", "It is ready when it takes a breath." |
| `1640` | "One drop.", "Then the whole roof." |
| `1810` | "An old song, a little out of tune.", "It has been raining on it for years." |
| `1910` | "A long whistle, made of steam.", "It means something sweet is near." |
| `2040` | "Four sounds, one corner." |
| `2240` | "Somebody is still calling.", "Somebody is still coming down." |

| Person | Name | Role | Text |
|---|---|---|---|
| `flower-carrier` | The flower carrier | Carries more than can be seen past | "I cannot see where I go, so I whistle and they step aside. All day I have roses in my face. At home I like it plain." |
| `knife-grinder` | The knife grinder | Plays before he works | "First the flute, then I wait. Somebody always remembers a knife. The good ones come back every year, a little thinner. So do I." |
| `organ-grinder` | The organ grinder | Turns the same eight songs | "The box is older than I am, and heavier. People say it is out of tune. I say it is the city that moved." |
| `sweet-potato-seller` | The sweet potato seller | Can be heard three streets away | "The whistle is only steam that wants out. Children think I do it on purpose. I let them think so." |

---

### Task 1: A front page for seven

**Files:** Modify `src/pages/index.astro`, `src/front-page.ts`, `tests/e2e/front.spec.ts`.

**Interfaces:**
- `--letters` becomes the length of the longest **word** in any name.
- `--tall` on `.front`: `100svh`, and on an upright screen `max(100svh, var(--count) * 104px)`. Bands, labels and phone type sizes are measured in it. Pictures keep the size of the screen.
- Produces `onScreen(share: { at: number; size: number }, tall: number, scrolled: number, screen: number): { at: number; size: number }` in `src/lib/bands.ts`: the same band in shares of the screen.

- [ ] **Step 1: Write the failing tests**
  - `bands.test.ts`: `onScreen({ at: 0.5, size: 0.125 }, 800, 100, 640)` is `{ at: 0.46875, size: 0.15625 }`; with `tall === screen` and `scrolled === 0` the share does not change
  - The helper that puts other names into the page (in "the names of N cities") moves to the top of the file, sets `--letters` by word, and runs for 3, 6, 7 and 8
  - With the seven names at 1280x800: "Mexico City" has two lines, every name is at least 36 px high in type, and the tops of all times are within 1 px
  - With seven at 360x640: every band is at least 104 px high, the page is 728 px high and scrolls, "Mexico City" has one line, and the heading overlaps no name. At 390x844 the page does not scroll
  - With seven at 320x568 and text twice as large, no words overlap
  - With seven at 360x640, scrolled to the end: the last city opens, its band never moves by more than 2 px in the first frame, and it fills the screen at the end. Escape during opening brings all seven back at the same scroll position
- [ ] **Step 2: Run** `npx vitest run bands; npx playwright test front`. Expected: the new tests FAIL, the old ones pass.
- [ ] **Step 3: Implement.** On a wide screen `h2` gets `width: min-content`, on an upright one it keeps `max-content`. Before a band opens, the page stops its transitions, fixes `.front` to the screen, gives all bands their `onScreen` shares, and only then starts to open. `reset` undoes this and restores the scroll position.
- [ ] **Step 4: Run.** Expected: PASS. `npm run looks` shows no difference: with five cities nothing changes.
- [ ] **Step 5: Commit** `feat: make room for seven cities on the front page`

### Task 2: Paris, its opening and its plain page

**Files:**
- Create: `src/content/paris/{index,chapters,people,windows,house}.ts`, `src/pages/paris/index.astro`, `src/pages/paris/people/[slug].astro`, `src/paris-page.ts`, `src/lib/dawn.ts`, `scripts/placeholders/paris.ts`, `tests/unit/paris.test.ts`, `tests/e2e/paris.spec.ts`
- Modify: `src/content/types.ts`, `src/content/front.ts` (streets only), `src/layouts/{Base.astro,global.css}`, `src/components/{Clock,ChapterShell}.astro`, `src/lib/clock-view.ts`, `src/chapters/empty/{Chapter.astro,style.css}`, `scripts/{placeholders,check-budgets}.ts`, `tests/unit/content.test.ts`, `tests/e2e/{newer-cities,pages,budget}.spec.ts`

**Interfaces:**
- `City['id']` and `City['path']` gain `'paris'`. `Chapter` gains `level?: string`.
- `house.ts` exports `levels = ['Roof', 'Sixth floor', 'Fifth to third floor', 'Second floor', 'Stairs', 'Ground floor', 'Below'] as const`. The chapters take their level from it, except "The whole house". The drawings take the order of the floors from it.
- `scripts/placeholders/paris.ts` fixes the house once in `HOUSE` (colors, window sizes, place of the stairs) and draws every view of it from there.
- `Empty` gains `after?: Media[]`, one day picture for each of the four layers, inside the same `.plate` and marked `data-after`, and a slot `over` above the street. Both are unused by the other cities.
- Produces `dawn({ at: number }): (stage: HTMLElement) => ChapterMotion` in `src/lib/dawn.ts`: day pictures and washes fade in around progress `at`. It turns `stage.dataset.light` exactly at `at`.
- `Clock.astro` shows the level under the digits in both inks (`[data-level]`) when the city has levels. `ChapterShell` also holds it as a visually hidden first line of the words, which is visible without JavaScript.

- [ ] **Step 1: Write the failing tests**
  - `content.test.ts`: Paris follows the chapter table (id, start, screens) and the order of its people, as for the other cities
  - `paris.test.ts`: the levels of the chapters never go up, except in the last chapter; every level of `levels` is used
  - `newer-cities.spec.ts`: add Paris, starts `'night'`, times `[0, '05:10'] [1.8, '05:47'] [5.5, '10:00'] [11.5, '15:00'] [22, '21:58'] [24, '00:30'] [28, '01:30'] [0, '05:10']`
  - `paris.spec.ts`: the level reads "Roof" at 0, "Second floor" at 12 and "Below" at 25, also right after a jump through the clock menu, and has a contrast of 4.5 at each; at 1.7 the light ink shows and at 1.9 the dark one
  - `budget.spec.ts` and `pages.spec.ts` include `/paris` and its people
- [ ] **Step 2: Run** `npx vitest run content paris; npx playwright test newer-cities paris budget pages -g "Paris|paris"`. Expected: FAIL.
- [ ] **Step 3: Implement.** All ten chapters stand as plain picture and text. The opening is `together(emptyStreet, dawn({ at: 0.72 }))`, and five swifts turn away from the cursor with `gsap.quickTo`. The last chapter is `Empty` without its title. The page has `noindex`.
- [ ] **Step 4: Run.** Expected: PASS, except shared tests that need a scene from a later task. Name those in the ledger.
- [ ] **Step 5: Commit** `feat: open Paris on its roofs`

### Task 3: Zinc and Sixth floor

**Files:** Create `src/chapters/zinc/…`, `src/chapters/sixth-floor/…` (each `Chapter.astro`, `motion.ts`, `style.css`). Modify the page, script, drawings and `paris.spec.ts`.

**Interfaces:** Produces `zinc(stage: HTMLElement): ChapterMotion` with eighteen `[data-sheet]`, and `sixthFloor(stage: HTMLElement): ChapterMotion` with one `[data-sun]`.

- [ ] **Step 1: Write the failing tests**
  - Zinc: no sheet lies at 0.05, nine at 0.45, all at 0.85; between two neighboring sheets no gap is wider than 1 px at any of the three sizes; scrolling back takes them off again
  - Zinc: the color of a sheet follows the sky: its reflection layer has another opacity at 0.2 than at 0.8
  - Sixth floor: the square of sun moves in one direction only, crosses at least 45 % of the screen's width, and changes its slant; its middle stays on the floor or the wall, never on the ceiling
  - Reduced motion: Zinc shows bare, half covered and finished; the sun has a morning and a noon place; nothing travels
- [ ] **Step 2: Run** `npx playwright test paris`. Expected: FAIL.
- [ ] **Step 3: Implement.** A sheet slides down its own row and settles with `power2.out` during 0.06 of the chapter. The sun is one light shape with `skewX`.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: cover the roof and let the sun cross the small room`

### Task 4: Shutters and Second floor

**Files:** Create `src/chapters/shutters/…`, `src/chapters/second-floor/…`, `src/chapters/second-floor/tune.ts`. Modify the page, script, drawings, `paris.test.ts` and `paris.spec.ts`.

**Interfaces:**
- `shutters(stage: HTMLElement): ChapterMotion`. One tall front `[data-front-of-house]` of three floors moves up with holds, resting from 0 to 0.22, 0.4 to 0.6 and 0.78 to 1. Nine `[data-shutters]`, each with two leaves and a small moment behind them.
- `keyAt(progress: number): number | null` in `tune.ts`: which of fourteen keys the scroll holds down.
- `secondFloor(stage: HTMLElement): ChapterMotion` with fourteen `[data-key]`.

- [ ] **Step 1: Write the failing tests**
  - Shutters: at 0.1, 0.5 and 0.9 the fifth, fourth and third floor fill the screen, and no edge of the house shows at 1280x800, 390x844, 3440x1000 and 320x568
  - Shutters: closed when their floor arrives, all three open before it leaves; a press opens one early, and it stays open when the scroll goes back a little; a finger drawn upward over a window scrolls the page
  - `keyAt` returns only 0 to 13 or null, never the same key twice in a row without a pause, and uses at least eight keys
  - Second floor: exactly one key is down where `keyAt` says so; with a mouse the key below the cursor goes down within 150 ms and comes up again
  - Reduced motion: shutters are open at once without swinging; keys change color and do not move
- [ ] **Step 2: Run** `npx vitest run paris; npx playwright test paris`. Expected: FAIL.
- [ ] **Step 3: Implement.** A leaf turns with `rotateY` around its outer edge. Shutters listen to `pointerdown` and never call `preventDefault`.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: open the shutters and play the piano`

### Task 5: The stairs and The terrace

**Files:** Create `src/chapters/stairs/…`, `src/chapters/terrace/…`. Modify the page, script, drawings and `paris.spec.ts`.

**Interfaces:** Produces `stairs(stage: HTMLElement): ChapterMotion` with six `[data-flight]`, one inside the other, and `terrace(stage: HTMLElement): ChapterMotion` with twelve `[data-chair]`.

- [ ] **Step 1: Write the failing tests**
  - Stairs: every flight only grows while scrolling forward; together they cover the screen at every step of 0.1 at 1280x800, 390x844 and 3440x1000; all turn the same way, by at most 120 degrees over the chapter
  - Stairs: the caretaker is seen on one flight between 0.4 and 0.7
  - Terrace: no chair stands at 0.05, twelve at 0.85, in order from the door outward; no chair covers the words
  - Reduced motion: three still views of the stairs with `stills`; chairs folded, then open
- [ ] **Step 2: Run** `npx playwright test paris`. Expected: FAIL.
- [ ] **Step 3: Implement.** The size of a flight grows by a constant factor for each equal scroll step, so the fall feels even. No flight is drawn larger than its picture allows without blur.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: go down the stairs to the terrace`

### Task 6: The longest evening, Below and The whole house

**Files:** Create `src/chapters/longest-evening/Chapter.astro`, `src/chapters/below/…`, `src/chapters/whole-house/…`. Modify the page, script, drawings and `paris.spec.ts`.

**Interfaces:**
- The longest evening is `TheEarly` with two pictures in its slot `ground`, as in First boat, and runs `together(sunrise({ to: 'night' }), theEarly(story, paris))`.
- `below(stage: HTMLElement): ChapterMotion`: a column `[data-ground]` of four parts (pavement, cellar, pipes, platform) and a `[data-train]`.
- `wholeHouse(stage: HTMLElement): ChapterMotion`: the house in one upright picture in the slot `over` of `Empty`.

- [ ] **Step 1: Write the failing tests**
  - Evening: 21:58 is shown when the light turns; names, roles and words have a contrast of 4.5 at 0.1, 0.48, 0.52 and 0.95; the shared tests for people pass
  - Below: at 0.05, 0.35, 0.65 and 0.95 the middle of the screen shows part 1, 2, 3 and 4; no edge shows at 1280x800, 390x844, 3440x1000 and 320x568; the train enters after 0.75 and has a lit window on screen at 0.9
  - Whole house: at 0.05 the platform fills the screen; at 0.6 the house is seen from metro to roof with every window lit; at 1 only the first street is left, at night, exactly where it stood (shared test)
  - Whole house: the order of the floors in the picture is the order of `levels`
  - Reduced motion: parts fade into each other; the house is one still picture
- [ ] **Step 2: Run** `npx playwright test paris newer-cities -g "Paris|paris"`. Expected: FAIL.
- [ ] **Step 3: Implement.** The view starts large and only gets smaller, so the picture is never stretched beyond its size.
- [ ] **Step 4: Run.** Expected: PASS, all shared tests included.
- [ ] **Step 5: Commit** `feat: take the longest day down to the metro and back up`
- [ ] **Step 6: Stop.** Run all checks and `node scripts/measure-scroll.ts /paris`, build, and show the user Paris. Continue only when they say so.

### Task 7: Mexico City, its rings and its plain page

**Files:**
- Create: `src/content/mexico-city/{index,chapters,people,windows}.ts`, `src/pages/mexico-city/index.astro`, `src/pages/mexico-city/people/[slug].astro`, `src/mexico-city-page.ts`, `src/lib/rings.ts`, `src/components/Rings.astro`, `scripts/placeholders/{mexico-city,calls}.ts`, `tests/unit/mexico-city.test.ts`, `tests/e2e/mexico-city.spec.ts`
- Modify: the same shared files as in Task 2

**Interfaces:**
- `City['id']` and `City['path']` gain `'mexico-city'`.
- In `rings.ts`:

```ts
export type Voice = 'dog' | 'wheels' | 'bell' | 'flute' | 'hands' | 'drop' | 'organ' | 'whistle' | 'call';
/** One source of sound. `x` and `y` in percent of the stage, `at` the progress at which each ring starts. */
export type Source = { voice: Voice; x: number; y: number; at: number[] };
/** How long a ring lives, in progress, how far it reaches, in shares of the longer side of the screen, and how thick its line is, in pixels. */
export const voices: Record<Voice, { life: number; reach: number; line: number }>;
export function ringAt(start: number, life: number, progress: number): { size: number; shown: number };
/** Moves every `[data-ring]` on the stage. */
export function ringing(stage: HTMLElement): ChapterMotion;
```

- `Rings.astro` takes `sources: Source[]` and draws one hidden circle for each ring. Sources live in `chapters.ts` of the city, as `sources?: Source[]` on `Chapter`.
- Rings follow the scroll, not a timer: a reader who stops sees a sound stand still.
- `calls.ts` exports `callOf(voice: Voice, rate: number): Float32Array`, plain generated tones for bell, flute, whistle and organ, laid over the quiet noise of the chapter's stand-in sound. It copies no known call or song.

- [ ] **Step 1: Write the failing tests**
  - `content.test.ts`: the chapter table and the order of the people
  - `mexico-city.test.ts`: `ringAt` shows nothing before its start and after its life; its size only grows from 0 to 1; its `shown` falls to 0 at the end
  - `mexico-city.test.ts`: at every progress of every chapter at most 12 rings are alive; no two voices have the same `life`, `reach` and `line`; every chapter except The corner names its sound in its first line
  - `newer-cities.spec.ts`: add Mexico City, starts `'night'`, times `[0, '05:00'] [4, '06:06'] [8, '11:00'] [14, '16:40'] [21.5, '19:18'] [23, '20:40'] [28, '22:40'] [0, '05:00']`
  - `mexico-city.spec.ts`: in Quiet no ring shows at 0.3; at 0.5 one ring shows around the dog and is larger at 0.55; reduced motion: the ring keeps its size and only fades
  - `budget.spec.ts` and `pages.spec.ts` include `/mexico-city` and its people
- [ ] **Step 2: Run** `npx vitest run content mexico; npx playwright test newer-cities mexico-city budget pages -g "Mexico|mexico"`. Expected: FAIL.
- [ ] **Step 3: Implement.** A ring is a round element with a border, moved by `scale` and `opacity`. It is drawn at its full size, so its line gets thinner toward the middle and never blurs. The opening is `together(emptyStreet, ringing)`.
- [ ] **Step 4: Run.** Expected: PASS, except shared tests that need a later scene. Name those in the ledger.
- [ ] **Step 5: Commit** `feat: open Mexico City with one bark`

### Task 8: A hundred roses and The bell

**Files:** Create `src/chapters/roses/…`, `src/chapters/the-bell/…`. Modify the page, script, drawings and `mexico-city.spec.ts`.

**Interfaces:** Produces `roses(stage: HTMLElement): ChapterMotion` with six `[data-bundle]` at three depths, forty `[data-petal]` and the pictures and washes of `sunrise({ to: 'day' })`, and `theBell(stage: HTMLElement): ChapterMotion` with seven `[data-door]`.

- [ ] **Step 1: Write the failing tests**
  - Roses: near bundles travel at least 1.8 times as far as far ones; at 0.5 the clock shows 06:06 and the light turns; no bundle covers the words
  - Roses: with a mouse, petals within 120 px of the cursor move away from it and return; with touch no listener moves them
  - Bell: number of open doors at 0.1, 0.3, 0.6 and 0.9 is 0, at least 1, at least 4 and 7; a door opens only after a ring has reached it
  - Reduced motion: bundles stand still; doors are closed, then open
- [ ] **Step 2: Run** `npx playwright test mexico-city`. Expected: FAIL.
- [ ] **Step 3: Implement.** The moment a door opens is calculated from `ringAt` and the distance to the bell, not written down by hand.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: carry the roses in and ring the bell`

### Task 9: The flute and Lunch

**Files:** Create `src/chapters/the-flute/…`, `src/chapters/lunch/{Chapter.astro,griddle.ts,motion.ts,style.css}`. Modify the page, script, drawings, `mexico-city.test.ts` and `mexico-city.spec.ts`.

**Interfaces:**
- `theFlute(stage: HTMLElement): ChapterMotion` with `[data-wheel]` and fourteen `[data-spark]`.
- `tortillaAt(i: number, progress: number): { landed: number; puffed: number; turned: number }` in `griddle.ts`, each from 0 to 1. `lunch(stage: HTMLElement): ChapterMotion` with six `[data-tortilla]`.

- [ ] **Step 1: Write the failing tests**
  - Flute: equal scroll steps turn the wheel by equal angles within 1 %, at least two full turns in all, and backward when scrolling back; sparks show only while the blade touches the stone, from 0.35 to 0.85
  - Flute: rings come before the grinder is in view: at 0.12 a ring shows and he is off the screen; at 0.3 he is on it
  - `tortillaAt`: lands, then puffs, then turns, never in another order; all six are turned at 0.9
  - Lunch: a press turns the tortilla below it once within 400 ms; a finger drawn upward over the plate scrolls the page
  - Reduced motion: wheel and tortillas have a before and an after
- [ ] **Step 2: Run** `npx vitest run mexico; npx playwright test mexico-city`. Expected: FAIL.
- [ ] **Step 3: Implement.** A tortilla turns with `rotateX` and shows its browned side past the middle.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: grind the knives and turn the tortillas`

### Task 10: The first drop and The organ

**Files:** Create `src/chapters/first-drop/…`, `src/chapters/the-organ/{Chapter.astro,crank.ts,motion.ts,style.css}`. Modify the page, script, drawings, `mexico-city.test.ts` and `mexico-city.spec.ts`.

**Interfaces:**
- `firstDrop(stage: HTMLElement): ChapterMotion`: rings of the voice `drop`, `[data-rain]` in two depths, `[data-wet]` the mirror in the street, `[data-glow-behind]` the light behind the clouds.
- `turnedBy(from: { x: number; y: number }, to: { x: number; y: number }): number` in `crank.ts`: the angle in degrees between two points around the origin, always the short way, from -180 to 180.
- `theOrgan(stage: HTMLElement): ChapterMotion` with `[data-crank]`.

- [ ] **Step 1: Write the failing tests**
  - Storm: one ring at 0.08, more than one at 0.25, no more than 12 at any time; the mirror is dry at 0.1 and whole at 0.7; words have a contrast of 4.5 at 0.05, 0.5 and 0.9
  - Storm: the light behind the clouds never changes by more than 0.1 of its opacity within 100 ms, also during a fast scroll or a jump
  - `turnedBy({ x: 1, y: 0 }, { x: 0, y: 1 })` is 90; from 170 to -170 degrees it is 20, not -340
  - Organ: the crank follows the scroll; a mouse that circles it once turns it once and brings new rings; the scroll goes on from there without a jump
  - Reduced motion: the street turns wet without falling rain and the light behind the clouds stays still; the crank has two positions
- [ ] **Step 2: Run** `npx vitest run mexico; npx playwright test mexico-city`. Expected: FAIL.
- [ ] **Step 3: Implement.** The light behind the clouds runs over time with a CSS transition of 1.5 seconds. The scroll only says whether it is on. Once 12 rings are alive, further drops are part of the drawn rain layers, so the rain gets denser without more rings.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: let it rain, and turn the organ`

### Task 11: The whistle, The corner and The last call

**Files:** Create `src/chapters/the-whistle/…`, `src/chapters/the-corner/Chapter.astro`, `src/chapters/last-call/…`. Modify `src/chapters/one-table/Chapter.astro` (a slot `over` between its picture and the cards), the page, script, drawings and `mexico-city.spec.ts`.

**Interfaces:**
- `theWhistle(stage: HTMLElement): ChapterMotion`: `[data-steam]` in four layers over two pictures of the street, dusk and night, each with its wash.
- The corner is `OneTable` with `Rings` of four voices in its slot `over`, and runs `together(theEarly(story, mexicoCity), ringing)`.
- `lastCall(stage: HTMLElement): ChapterMotion`: the city from above in the slot `over` of `Empty`, with one bicycle and the rings of many streets.

- [ ] **Step 1: Write the failing tests**
  - Whistle: one long ring before the cart is in view; at 0.5 the steam covers the whole screen (no point of the street can be told from it at five measured spots), the clock shows 19:18, and the clock, the title and the lines have a contrast of 4.5 at 0.44, 0.48, 0.53 and 0.6; at 0.9 the steam is gone and it is night
  - Corner: rings of four voices show at 0.6, below the cards and the words; the shared tests for people pass
  - Last call: at 0.5 at least six rings show over the city; at 1 only the first street is left, exactly where it stood (shared test); no edge shows at 1280x800, 390x844, 3440x1000 and 320x568
  - Reduced motion: evening fades into night without steam; the last call has two still views
- [ ] **Step 2: Run** `npx playwright test mexico-city newer-cities -g "Mexico|mexico"`. Expected: FAIL.
- [ ] **Step 3: Implement.** The steam gets darker as the light turns, and lies below the shades of the clock and the words. The picture of the street changes only while it is covered.
- [ ] **Step 4: Run.** Expected: PASS, all shared tests included.
- [ ] **Step 5: Commit** `feat: end Mexico City on one of many calls`

### Task 12: Seven bands

**Files:** Modify `src/content/{cities,front}.ts`, `src/pages/about.astro`, both city pages, `tests/e2e/{front,cities,pages,kept-pages}.spec.ts`, `tests/looks/newer-cities.spec.ts`, `README.md`, the status lines of the three designs, `/Users/mashhadi/Developer/studio/TRACKER.md`.

- [ ] **Step 1: Write the failing tests**
  - the front page shows Mexico City, Paris, Berlin, Prague, Istanbul, Karachi and Tokyo, in this order, each with its own time and light
  - Paris and Mexico City join every list of cities in these files: opening, no jump when the story takes over, reduced motion, slow first visit with an own measuring spot, kept pages
  - the tests of Task 1 for seven names also pass on the real page
  - `/` stays below 800 KB on a phone
  - `/about` leads to all seven cities
- [ ] **Step 2: Run** `npx playwright test front cities pages kept-pages budget`. Expected: FAIL.
- [ ] **Step 3: Implement.** Add both to `cities`, change the title to "Seven cities, right now", and remove `noindex`. About gets "Paris, top to bottom follows one house on the longest day, from 05:10 to 01:30, and four people who hold it up.", "Mexico City, by ear follows one day in July, from 05:00 to 22:40, and four people you hear before you see them." and "footage and voices from the seven cities". Only if `/` is over its limit does a phone load the picture of the current light first and the other one later.
- [ ] **Step 4: Looks.** Add twelve positions for each new city, at least one in every chapter. Among the old pictures renew only the front page and `/about`, after looking at each.
- [ ] **Step 5: Run** `npm run verify`, then `npm run looks`, then `node scripts/measure-scroll.ts` for `/paris` and `/mexico-city`. Expected: all pass, about 60 frames per second, no task over 50 ms.
- [ ] **Step 6: Notes.** Update the README (addresses, media table, Next, Decisions), the designs' status, the tracker's row and its log.
- [ ] **Step 7: Commit** `feat: give Paris and Mexico City their bands`

### Task 13: Independent review

- [ ] One fresh reviewer checks the whole branch with the Review Focus above. Important findings are fixed, each with a test that failed first. Then ask the user about merging, and separately about pushing.

## Left to the builder

Curves, exact colors within the palettes of the designs, texts that describe pictures, layer counts not named here, window positions, places of the rings, and the drawings themselves.

## Open facts

The hours of the roofer, the garbage truck and the organ grinder are not confirmed, nor is the metro service for 21 June 2027. None of them blocks building: they are minutes in a table and single sentences.
