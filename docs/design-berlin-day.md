# Berlin, lamp to lamp: design and plan

**Status:** direction chosen by the user on 2026-12-27 ("Continue into the day", then "keep going" while away). The recommended approach A was taken without a separate approval, so the work stayed on its own branch until the user had it merged on 2026-12-28.
**Builds on:** [the Berlin design](design.md) and [the Karachi design](design-karachi.md). Their motion, sound, accessibility and loading rules apply.
**Title:** a working title.

## Intent

Berlin becomes about as long as Karachi: 12 chapters and 29.5 screens instead of 7 and 18. It no longer ends at 07:00. The day goes on, and the four people who woke first go to bed before everyone else.

## Goals

- The four people still hold the story together, up to the last picture
- The ending belongs to Berlin. Karachi returns to its start, Berlin goes to sleep
- The existing seven chapters keep their scenes, addresses and positions
- Each new chapter has one effect that no other chapter has

## Not included

- The connecting page between the cities, which gets its own design
- More cities, real footage, "Start here" for Berlin

## It fails if

- It turns into a tour of sights
- The middle feels like Karachi with other pictures

## Approaches considered

| Approach | Trade-off |
|---|---|
| **A. The early go to bed (chosen)** | An ending only Berlin has. Texts of the people change too |
| B. Full circle, 04:00 to 04:00 | Complete, but the same ending as Karachi |
| C. The four disappear after 07:00 | Easiest, but a tour of sights |

## The new chapters

Times assume 1 April: sunrise 06:44, sunset 19:37, summer time. Tempelhofer Feld is open until 20:30 in April.

| Clock | Chapter | Screens | Starts at | Scene | Lines |
|---|---|---|---|---|---|
| 10:00 | Courtyards | 2.5 | 18 | Three gates grow and pass by, one inside the other, up to the last yard | Behind every door, another door. / Behind the last one, the baker sleeps. |
| 15:00 | The field | 3 | 20.5 | Kites over the old runway of Tempelhof lean toward the cursor on their strings | They closed the airport. / The sky stayed open. |
| 17:30 | Späti | 2 | 23.5 | Three fridge doors swing open, and their light fills a dark shop | Everyone stops here / on the way to somewhere else. |
| 19:20 | Lamps on | 2.5 | 25.5 | The street of 04:00 at sunset. Its lamps come on | The same lamps. / Different people under them. |
| 21:30 | Lights out | 1.5 | 28 | The street of 04:00. Only four windows are lit, and they go dark one by one until 22:00 | Four people go to bed. / Everyone else goes out. |

## Rules

- Only transform and opacity move
- Reduced motion: still views that fade through the background, kites at rest, doors open without swinging
- Without JavaScript every chapter is one plain picture with its words
- Clock and page light: day until the Späti, dark indoors, day again, night from 19:37
- The footer is night, like the end of the story
- Pictures of the new chapters: at most 3 MB together

## Plan

1. Content, name, light and footer, with tests for times, lengths and the end at 22:00
2. Courtyards, with tests that no edge of a yard ever shows and that reduced motion stands still
3. The field, with tests that kites follow the cursor, stay on their strings and rest with reduced motion
4. Späti, with tests that doors open in turn and the clock stays readable
5. Lamps on and Lights out, with tests that all four windows are in view at every size and dark at the end
6. Readability of every word and the clock, small screens, doubled text, plain page, speed, picture comparison of the first seven chapters
