# Berlin before it wakes

**Goal:** cinematic scroll stories of cities: Berlin from 04:00 to 07:00 at `/`, and one full day in Karachi at `/karachi`.
**Status:** active
**Started:** 2026-12-27

See [the design](docs/design.md), [the story and shoot plan](docs/story.md) and [the build plan](docs/plan.md).

## Run it

```bash
npm install
npm run placeholders
npm run dev
```

Checks: `npm run verify` runs the type check, unit tests and browser tests side by side. Browser tests use the installed Google Chrome.

## Replace the placeholders

Every picture and sound is a drawn or generated stand-in. To swap one, save your file over it in `public/media/`, with the same name and format. No code changes are needed.

| Chapter | Files | Notes |
|---|---|---|
| Empty | `empty/sky`, `far`, `houses`, `street` | Four layers, 2400x1350. All but `sky` need a transparent background. Window positions are in `src/content/berlin/windows.ts` |
| First train | `first-train/viaduct`, `train` | `train` is one long side view, 4800x1000, filling its frame from top to bottom |
| Market | `market/01` to `09` | Any proportions; pictures are cropped to fit |
| Bread | `bread/facade`, `bread/desktop/000` to `119`, `bread/phone/000` to `059` | One locked-off shot, exported as frames: 1600x900 and 800x1000. Both sets can be cropped from the same take |
| People | `people/<name>`, `people/<name>-1` and so on | Portraits 1600x1200, face near the center |
| Sunrise | `sunrise/night`, `day` | Same tripod position, so one fades into the other |
| Awake | `awake/01` to `04` | Shown as quick cuts |
| Sound | `sound/<chapter>` | About 10 seconds, made to loop |

To use a clip instead of a picture, change its entry in `src/content/` to `{ kind: 'video', src: '...mp4', poster: '...webp', alt: '...' }`. To use another file type, change the path there too. All text is in `src/content/`.

`npm run placeholders` draws only stand-ins that are missing, so it never replaces your footage. Naming part of a path, such as `npm run placeholders market`, redraws every matching picture **even if you have replaced it**.

Size limits: 1.5 MB before the first view on desktop, 800 KB on phones, 8 MB and 3 MB for the bread frames. `npm run verify` checks them.

## Checked so far

- Chrome, with automated tests, including reduced motion, touch and no JavaScript
- Scrolling the whole story on a processor slowed down four times: about 60 frames per second

Not checked yet: Safari, Firefox and a real phone.

## Next

- Karachi: the night half (04:45 to sunrise, plus the people) is built on branch `build/karachi`. The later chapters are single pictures. Look at it together, then go on with Task 7 of [its plan](docs/plan-karachi.md)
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

## Decisions

- The scroll position is kept in the browser history in screen heights, so Back and reload return to the same minute on any screen size
- If the story script takes longer than six seconds, the plain page stays
- With reduced motion, clips show only their poster
- Media lives in `public/media/`, so swapping footage needs no code
