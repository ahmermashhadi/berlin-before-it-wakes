# Berlin before it wakes: design

**Status:** approved 2026-12-27. Nothing is built.
**Date:** 2026-12-27
**Story and shoot plan:** [berlin-before-it-wakes.md](story.md)

## Intent

A cinematic scroll story of Berlin from 04:00 to 07:00, told through the people who wake it.

Assumption, not confirmed: this is a personal showpiece. It ends on a feeling and credits, not a sales message.

## Goals

- All seven requested features, each with a job in the story: section transitions, page transitions, parallax, scroll animation, cursor interaction, media showcase, micro interactions
- Each chapter can be improved alone as new footage arrives
- Works well on a mid-range phone

## Not included

- 3D or WebGL effects
- Shop, accounts, contact form, analytics or cookies
- German version at launch; text is kept in one place so it can be added

## It fails if

- Effects are remembered and people are not
- Scrolling feels heavy or hijacked
- It looks like a tourist postcard

## Approaches considered

| Approach | Trade-off |
|---|---|
| **Layered web page (chosen)** | Light, accessible, footage swaps easily; no liquid or 3D effects |
| One continuous film | Most seamless; heavy, and every new shot means a re-edit |
| 3D stage | Most spectacular; most work, weakest on phones |

Chosen by the user because footage will arrive over months of mornings.

## Pages

- `/`: the story
- `/people/driver`, `/people/florist`, `/people/baker`, `/people/sweeper`: one portrait, a short text, 3 to 5 photos or clips, next person
- `/about`: credits and how it was made

## Chapters

Length is in screen heights of scrolling.

| Clock | Chapter | Length | Behavior |
|---|---|---|---|
| 04:00 | Empty | 2.5 | Black, clock only. Lamps fade up. Cursor glow lights nearby windows. 3 or 4 parallax layers |
| 04:20 | First train | 1.5 | A close, full-height train side crosses the screen; the next chapter is behind it. Giant type travels with it |
| 04:45 | Market | 3 | Flower photos and clips drift at different speeds; color arrives |
| 05:30 | Bread | 4 | A lit window grows to fill the screen, then hands at work play frame by frame with scroll |
| 06:15 | The early | 3 | Four portraits; each opens its page |
| 06:50 | Sunrise | 2.5 | Day layer fades in over night. Type changes from light to dark |
| 07:00 | Awake | 1.5 | Crowd clips, clock stops, last line, credits |

## Clock

- Fixed in one corner. Maps scroll to time through one table of chapter start times, evenly within each chapter, so its pace changes from chapter to chapter.
- Runs backward when scrolling up. Stops at 07:00.
- Opens a chapter menu. Pointer jumps cross-fade; keyboard jumps are instant.
- Each chapter has its own link, such as `/#0530`.

## Opening a person

- The clicked portrait grows from its place to full screen, and shrinks back to it on close.
- It can be reversed midway. Input is never locked.
- The address changes to the person's page. Browser Back closes it and returns to the same minute.
- Opened directly, the same address works as a normal page.

## Motion rules

- Animate only `transform` and `opacity`. Bread is the exception: it draws images to a canvas.
- Cursor glow is a pre-made soft image on a spring, only where `(hover: hover) and (pointer: fine)`.
- Buttons respond on press: `scale(0.97)`, 100 to 160 ms.
- No scroll snapping, and no control of the user's scroll speed beyond Lenis smoothing.
- Phones: native touch scrolling, `svh` screen heights, lit windows glow as they enter view.
- Reduced motion: Lenis off, no parallax or cursor glow, chapters cross-fade, bread shows three still images, clock steps by chapter.

## Sound

Off by default. One button turns on street ambience that cross-fades between chapters.

## Look

- Deep blue, lamp orange, pale morning. No neon.
- One openly licensed, condensed sans family, reminiscent of transit signs. Self-hosted.
- Text over footage always has a dark or light gradient behind it.

## Build

- Astro for pages, GSAP for scroll and expand effects, Lenis for smooth scrolling. TypeScript, plain CSS, no React.
- One folder per chapter: markup, styles, motion and media together.
- All text and media paths in content files, so footage swaps need no code change.
- Static output. Hosting is chosen later.
- Labelled placeholder images until real footage exists.

## Limits

| Item | Desktop | Phone |
|---|---|---|
| Loaded before first view | 1.5 MB | 800 KB |
| Bread frames | 120, 8 MB total | 60, 3 MB total |

Each chapter's media loads when the reader is one chapter away. If bread frames are late, the first frame stays on screen.

## Done means

- All seven chapters and six pages work with placeholders
- Clock is right scrolling both ways, on jumps and after a reload
- Back button and direct links work for every person
- Whole story usable by keyboard and with reduced motion
- Limits above are met, and no visible stutter on a real mid-range phone
- Checked in Chrome, Safari and Firefox

## Left to the builder

Exact font, curves and layer speeds, within the rules above.
