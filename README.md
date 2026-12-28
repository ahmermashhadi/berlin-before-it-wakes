# Berlin, lamp to lamp

The folder and package still carry the first title, Berlin before it wakes.

**Goal:** cinematic scroll stories of cities: one day in Berlin from 04:00 to 22:00 at `/berlin`, the shortest day in Prague from 06:40 to 23:30 at `/prague`, one night in Istanbul from 17:50 to 07:40 at `/istanbul`, one full day in Karachi at `/karachi`, one night in Tokyo from 15:20 to 04:50 at `/tokyo`, and the longest day in one house in Paris from 05:10 to 01:30 at `/paris`. The front page at `/` shows every city in the time and light it has right now.
**Status:** active
**Started:** 2026-12-27

See [the design](docs/design.md), [the story and shoot plan](docs/story.md), [the build plan](docs/plan.md), [Berlin's day after 07:00](docs/design-berlin-day.md), [the front page](docs/design-arrivals.md), [Istanbul](docs/design-istanbul.md), [Tokyo](docs/design-tokyo.md), [Prague](docs/design-prague.md) and [Paris](docs/design-paris.md).

## Run it

```bash
npm install
npm run placeholders
npm run dev
```

Checks: `npm run verify` runs the type check, unit tests and browser tests side by side. Browser tests use the installed Google Chrome.

## Put it online

Cloudflare builds `main` with `npm run build` and serves `dist/`, as set in `wrangler.jsonc`. The `name` in that file must be the name of the project in Cloudflare.

## Replace the placeholders

Every picture and sound is a drawn or generated stand-in. To swap one, save your file over it in `public/media/`, with the same name and format. No code changes are needed.

| Chapter | Files | Notes |
|---|---|---|
| Front page | `front/<city>-day`, `<city>-night` | 2400x1350, same tripod position. The picture the story begins with (day for Istanbul and Tokyo, night for the others) must match its first view, or the street jumps when the story takes over |
| Empty | `empty/sky`, `far`, `houses`, `street` | Four layers, 2400x1350. All but `sky` need a transparent background. Window positions are in `src/content/berlin/windows.ts` |
| First train | `first-train/viaduct`, `train` | `train` is one long side view, 4800x1000, filling its frame from top to bottom |
| Market | `market/01` to `09` | Any proportions; pictures are cropped to fit |
| Bread | `bread/facade`, `bread/desktop/000` to `119`, `bread/phone/000` to `059` | One locked-off shot, exported as frames: 1600x900 and 800x1000. Both sets can be cropped from the same take |
| People | `people/<name>`, `people/<name>-1` and so on | Portraits 1600x1200, face near the center |
| Sunrise | `sunrise/night`, `day` | Same tripod position, so one fades into the other |
| Awake | `awake/01` to `04` | Shown as quick cuts |
| Courtyards | `courtyards/gate-1` to `3`, `yard` | 1600x900. The hole in a gate is transparent, in the exact middle, 30 percent wide and 36 percent high |
| The field | `the-field/field`, `kite-1` to `5` | Kites are square with a transparent background. The places of the five people who hold them are in `src/chapters/the-field/flyers.ts` |
| Späti | `spaeti/shop`, `shelf-1` to `3`, `door` | Shelves and door are 480x837. Their places in `shop` are set in `src/chapters/spaeti` |
| Lamps on | `lamps-on/day`, `night` | Same tripod position, the street of Empty, framed the same |
| Lights out | the files of Empty | |
| Sound | `sound/<chapter>` | About 10 seconds, made to loop |

Karachi's files are in `public/media/karachi/`:

| Chapter | Files | Notes |
|---|---|---|
| Before, Again | `before/sky`, `far`, `houses`, `street` | As in Berlin. Again shows the same four |
| The call | `the-call/roofs`, `ring-1` to `ring-6` | One dark view, and the same view six times with only the newly lit windows on a transparent background |
| Harbour | `harbour/01` to `09` | Any proportions |
| Chai | `chai/stall`, `pan`, `glass` | `pan` and `glass` are transparent. The lip of the pan must stand straight above the glass |
| Sunrise, Sea View | `sunrise/night`, `day`; `sea-view/day`, `night` | Same tripod position for each pair |
| The bride | `the-bride/bus`, `far`, `middle`, `near`, `frame` | The three streets repeat sideways, so left and right edge must match. `middle`, `near` and `frame` are transparent |
| White heat | `white-heat/street` | Without real shadows. The moving ones are drawn in `src/chapters/white-heat/style.css` and must fit the picture |
| Tape ball | `tape-ball/street` | Pale, because dark words stand on it |
| Burns Road | `burns-road/01` to `09` | `05` opens to the whole screen: 1600x1200. The others 800x600 |
| The four | `people/<name>`, `people/<name>-1` and so on | As in Berlin |

Istanbul's files are in `public/media/istanbul/`:

| Chapter | Files | Notes |
|---|---|---|
| Last light, The same street | `last-light/sky`, `far`, `houses`, `street`; the same four in `same-street` | As in Berlin. Both sets from the same tripod position, one in the evening and one in the morning |
| The crossing | `the-crossing/evening`, `night`, `europe`, `asia`, `asia-lit`, `rail` | The horizon lies at 46 percent of the height. The shores are transparent, 1600x440, and stand on their lower edge |
| The lines | `the-lines/railing`, `deck`, `water`, `fish` | Three views that follow each other downwards. `fish` is transparent and looks to the left |
| The table | `the-table/wood`, and eleven plates | Plates are square, seen from above, transparent around the rim |
| Last boat | `last-boat/water`, `boat` | The horizon lies at 45 percent of the height. `boat` is transparent |
| The strait | `the-strait/houses` | Bright enough that the dark ship is felt. The ship is drawn in `src/chapters/the-strait` |
| Soup | `soup/room` | Seen from the street. Fog and window frame are drawn in `src/chapters/soup` |
| Rings | `rings/oven`, `tray`, `ring` | One transparent ring, 500x210, is used sixteen times |
| First boat | `first-boat/night`, `day` | Same tripod position |
| The four | `people/<name>`, `people/<name>-1` and so on | As in Berlin |

Tokyo's files are in `public/media/tokyo/`:

| Chapter | Files | Notes |
|---|---|---|
| Rain, After the rain | `rain/sky`, `far`, `houses`, `street`; the same four in `after-the-rain` | As in Berlin. Both sets from the same tripod position. The rain is part of the picture |
| Umbrellas | `umbrellas/road` | A crossing from straight above, without people. The umbrellas are drawn in `src/chapters/umbrellas` |
| Signs | `signs/day`, `night`; `noodles`, `karaoke`, `sake`, `medicine`, `coffee`, `open` | Same tripod position for the first two, without the six signs. Signs are transparent around their edge |
| Six seats | `six-seats/bar` | Seen from the door. The cloth is drawn in `src/chapters/six-seats` |
| Almost | `almost/machine`, `cat` | `cat` is square and transparent. The claw is drawn in `src/chapters/almost` |
| Last train | `last-train/platform`, `city` | `city` repeats sideways, so its edges must match |
| One light | `one-light/city`, `block`, `lane`, `machine` | Each shows the middle fifth of the one before it, around 50 percent of the width and 45 percent of the height |
| The flashlight | `the-flashlight/dark`, `lit` | Same tripod position |
| First train | `first-train/night`, `day` | Same tripod position |
| The four | `people/<name>`, `people/<name>-1` and so on | As in Berlin |

Prague's files are in `public/media/prague/`:

| Chapter | Files | Notes |
|---|---|---|
| Dark, Dark again | `dark/sky`, `far`, `houses`, `street`; the same four in `dark-again` | As in Berlin. Both sets from the same tripod position |
| The bridge | `the-bridge/fog`, `saint`, `scholar`, `knight`, `angel` | The bridge ends at 50 percent of the width and 44 percent of the height. Statues are transparent, 800x1600 |
| Late sun | `late-sun/night`, `day` | Same tripod position |
| The hour | `the-hour/wall`, `dial`, `ring`, `figures` | `dial` and `ring` are square and transparent. `figures` shows twelve in one row, 3600x450. The hands are drawn in `src/chapters/the-hour` |
| Strings | `strings/workshop` | The puppet is drawn in `src/chapters/strings`, because it moves in parts |
| Snow | `snow/red`, `white` | Same tripod position |
| Lamps by hand | `lamps-by-hand/day`, `night`, `lamplighter` | Same tripod position, without the lamps, which are drawn in the page. The top of the wall lies at 68 percent of the height. `lamplighter` is transparent, 600x1200 |
| Carp | `carp/tub`, `fish` | Seen from straight above. The middle of the tub lies at 50 percent of the width and 42 percent of the height. `fish` is transparent and looks to the right |
| One table | `one-table/pub` | |
| The four | `people/<name>`, `people/<name>-1` and so on | As in Berlin |

Paris's files are in `public/media/paris/`:

| Chapter | Files | Notes |
|---|---|---|
| Roofs, The whole house | `roofs/sky`, `far`, `houses`, `roof`; the same four in `roofs-by-day` | As in Berlin. Both sets from the same tripod position. The swifts are drawn in `src/chapters/roofs` |
| Zinc | `zinc/boards`, `roofer` | `roofer` is transparent. The sheets are drawn in `src/chapters/zinc` |
| Sixth floor | `sixth-floor/room` | The sun from the skylight is drawn in `src/chapters/sixth-floor` |
| Shutters | `shutters/fifth`, `fourth`, `third` | Three windows each. They are stacked, so upper and lower edges must match. The shutters are drawn in `src/chapters/shutters` |
| Second floor | `second-floor/room` | The keys are drawn in `src/chapters/second-floor`. Phones show the part with the teacher |
| The stairs | `stairs/flight`, `hall`, `caretaker` | `flight` is one turn of the stairs from straight above, with a transparent middle |
| The terrace | `terrace/cafe` | Without chairs, which are drawn in `src/chapters/terrace` |
| The longest evening | `longest-evening/gold`, `violet` | Same tripod position |
| Below | `below/pavement`, `cellar`, `pipes`, `platform`, `train` | The first four are stacked, so upper and lower edges must match. `train` is transparent |
| The whole house | `whole-house/house` | The house cut open, 2000x4400, transparent around it |
| The four | `people/<name>`, `people/<name>-1` and so on | As in Berlin |

To use a clip instead of a picture, change its entry in `src/content/` to `{ kind: 'video', src: '...mp4', poster: '...webp', alt: '...' }`. To use another file type, change the path there too. All text is in `src/content/`.

`npm run placeholders` draws only stand-ins that are missing, so it never replaces your footage. Naming part of a path, such as `npm run placeholders market`, redraws every matching picture **even if you have replaced it**.

The pictures and clips of each city after Berlin may weigh 6 MB together. The drawn ones weigh under 3 MB. Real footage will need small files, made for phones, to stay below that.

Size limits: 1.5 MB before the first view on desktop, 800 KB on phones, 8 MB and 3 MB for the bread frames. `npm run verify` checks them.

## Add a city

1. Copy `src/content/karachi/` and fill in its chapters, people, windows and turns of the light. Add the name to `City` in `src/content/types.ts` and the city to `src/content/cities.ts`, which gives it a band on the front page. Its time zone and place decide the time and light there. Add its two pictures to `src/content/front.ts`.
2. Add its pages under `src/pages/` and a script such as `src/karachi-page.ts` that registers its scenes. Shared scenes: `empty`, `market`, `sunrise`, `the-early`. A story begins by day when its first turn of the light leads into the night.
3. Add its colors to `src/layouts/global.css` and its stand-ins to `scripts/placeholders/`.

## Checked so far

- Chrome, with automated tests, including reduced motion, touch and no JavaScript
- Scrolling the whole story on a processor slowed down four times: about 60 frames per second

Not checked yet: Safari, Firefox and a real phone.

## Next

- Check the open facts in Istanbul's design, above all whether large ships pass the strait at night, and let someone who lives there read the words
- Let someone who reads Japanese check the signs in Tokyo, and someone who lives in each city read the words
- Have the two new cities reviewed independently, as the others were
- Before filming the lamplighter in Prague, ask the city for the dates: in 2026 the rounds moved from Advent to January
- [Paris](docs/design-paris.md) is built, independently reviewed and on the front page. Decide whether phones should show more than the middle window of each floor before its real pictures are made. Next, build [Mexico City](docs/design-mexico-city.md) and the front page for seven, tasks 7 to 13 of the [plan](docs/plan-paris-mexico-city.md). After them Reykjavík
- Try the site on a real phone, and in Safari and Firefox
- Shoot the footage and replace the placeholders, starting with one chapter

## Known small issues

- A portrait clip that is not 4:3 jumps slightly at the end of opening
- Escape is ignored while a person is still loading
- Sound cannot be turned off while a person is open
- Jumping past the bread chapter still loads all its frames
- A phone held sideways loads the larger desktop bread frames
- The spoken names of the sound and clock buttons leave out "off" and the time
- The audio engine keeps running silently after sound is turned off
- With reduced motion, "Start here" in Karachi leads to the right chapter, but the clock shows that chapter's first minute
- With text twice as large on a phone, the words of the people chapter cover its lower cards
- On a slow connection, returning to a night chapter in Istanbul shows a light band and 17:50 until the script has loaded
- With text twice as large on a phone, the tower of bread rings in Istanbul lies in one heap
- Two of Istanbul's tests check less than their names say: the jump through the clock menu scrolls instead, and the page without JavaScript is not checked for pictures

## Decisions

- Paris goes down through one house, and the clock names the level. The day comes slowly over its first street, but the ground under the words turns in one short moment
- Every story is 29.5 screens long, Paris and Mexico City too
- The scroll position is kept in the browser history in screen heights, so Back and reload return to the same minute on any screen size
- If the story script takes longer than six seconds, the plain page stays
- With reduced motion, clips show only their poster
- Media lives in `public/media/`, so swapping footage needs no code
- Each city has its own chapters and own scenes. The engine receives a city and knows none by name
- Karachi's clock counts on past midnight inside, so 04:45 at the start and 04:45 at the end are different places
- There is no recorded call to prayer. The chapter shows light only
- Berlin goes on after 07:00 and ends when its four people go to bed. Karachi returns to its start, Berlin does not
- The front page is at `/`, and Berlin moved to `/berlin`. Old links to chapters and people lead on. A link to a chapter needs JavaScript for that
- The night picture of the front page is also part of each story's page. It stands there until the four layers of the street have loaded, so a slow first visit never goes dark
- Escape calls off a city that is opening. If its story does not come within eight seconds, the front page returns by itself
- A story's first paint waits for its second chapter to arrive (`rel="expect"`), and the picture kept from the front page stands before the street in the page. Browsers without this may show a dark moment on a slow connection
- Tokyo returns to its first street before sunrise, dry and without its umbrellas. Prague returns to its own under deeper snow
- Prague's snow and carp move by themselves, but only while they are seen. With reduced motion they rest
- Menus and footers lead to the front page instead of naming every other city
- Berlin's title stands on its street, not on black, so the street that opens on the front page stays in view
- A story may begin by day. Istanbul's words then stand on a warm haze, so its evening keeps its copper color
- Between day and night, Istanbul's crossing has a dusk of its own color. Fading one picture into the other alone looked gray
- On the crossing and on the first boat the ground under the words changes in one short moment, not with the scroll, because halfway no ink could be read on it
- The pictures of a street are drawn together with the page (`decoding="sync"`). Otherwise a busy computer could show it for a moment without its nearest layer
- In the Späti the page turns dark although it is day outside, because the shop is
